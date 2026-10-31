package lesson

import (
    "context"
    "errors"
    "io"
    "net/http"
    "net/http/httptest"
    "strings"
    "testing"
    "time"
)
type roundTripFunc func(*http.Request) (*http.Response, error)
func (f roundTripFunc) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }
type trackedResponse struct { io.Reader; closed bool }
func (b *trackedResponse) Close() error { b.closed = true; return nil }
func TestLessonDeadlineResponseBoundaries(t *testing.T) {
    for _, tc := range []struct { name string; size, want int }{
        {"small", 12, http.StatusOK}, {"exact limit", 1<<20, http.StatusOK},
        {"over limit", (1<<20)+1, http.StatusBadGateway},
    } {
        t.Run(tc.name, func(t *testing.T) {
            body := &trackedResponse{Reader: strings.NewReader(strings.Repeat("x",tc.size))}
            client := &http.Client{Transport: roundTripFunc(func(r *http.Request) (*http.Response,error) {
                deadline,ok := r.Context().Deadline()
                if !ok || time.Until(deadline) > 800*time.Millisecond { t.Fatal("missing bounded child deadline") }
                return &http.Response{StatusCode: http.StatusOK, Header: make(http.Header), Body: body},nil
            })}
            result := httptest.NewRecorder()
            proxyHandler(result, httptest.NewRequest("GET","/",nil), client,"https://upstream.example")
            if result.Code != tc.want { t.Fatalf("status %d want %d",result.Code,tc.want) }
            if tc.want == http.StatusOK && result.Body.Len() != tc.size { t.Fatal("accepted body truncated") }
            if tc.want != http.StatusOK && strings.HasPrefix(result.Body.String(),"xxx") { t.Fatal("truncated success escaped") }
            if !body.closed { t.Fatal("upstream response body not closed") }
        })
    }
}
func TestLessonDeadlineParentCancellation(t *testing.T) {
    parent,cancel := context.WithCancel(context.Background()); cancel()
    client := &http.Client{Transport: roundTripFunc(func(r *http.Request) (*http.Response,error) {
        if !errors.Is(r.Context().Err(),context.Canceled) { t.Fatal("parent cancellation lost") }
        return nil,r.Context().Err()
    })}
    result:=httptest.NewRecorder()
    proxyHandler(result,httptest.NewRequest("GET","/",nil).WithContext(parent),client,"https://upstream.example")
    if result.Code != http.StatusGatewayTimeout { t.Fatalf("status=%d",result.Code) }
}
type failingReader struct{}
func (failingReader) Read([]byte)(int,error) {return 0,errors.New("upstream read failed")}
func TestLessonDeadlineReadFailureClosesBody(t *testing.T) {
    body:=&trackedResponse{Reader:failingReader{}}
    client:=&http.Client{Transport:roundTripFunc(func(*http.Request)(*http.Response,error){
        return &http.Response{StatusCode:http.StatusOK,Header:make(http.Header),Body:body},nil
    })}
    result:=httptest.NewRecorder()
    proxyHandler(result,httptest.NewRequest("GET","/",nil),client,"https://upstream.example")
    if result.Code != http.StatusBadGateway || !body.closed {t.Fatal("read failure lost or resource not closed")}
}
