package lesson
import ("errors"; "io"; "net/http"; "net/http/httptest"; "strings"; "testing")
type trackedBody struct { io.Reader; closed bool }
func (b *trackedBody) Close() error { b.closed=true; return nil }
func TestLessonJSONContract(t *testing.T) {
    cases:=[]struct{ body, contentType string; ok bool }{
        {`{"sku":"A","quantity":2}`,"application/json",true},
        {`{"sku":"A","quantity":2} `,"application/json; charset=utf-8",true},
        {`{"sku":"A","quantity":2,"extra":1}`,"application/json",false},
        {`{"sku":"A","quantity":2} {}`,"application/json",false},
        {`null`,"application/json",false},
        {`{"sku":"A","quantity":0}`,"application/json",false},
        {`{"sku":"A","quantity":101}`,"application/json",false},
        {`{"sku":"A","quantity":2}`,"text/plain",false},
        {`{"sku":"`+strings.Repeat("x",5000)+`","quantity":2}`,"application/json",false},
    }
    for _, tc:=range cases { r:=httptest.NewRequest("POST","/",strings.NewReader(tc.body)); r.Header.Set("Content-Type",tc.contentType)
        _,err:=DecodeCreate(httptest.NewRecorder(),r); if (err==nil)!=tc.ok { t.Fatalf("accepted=%v want=%v body length=%d err=%v",err==nil,tc.ok,len(tc.body),err) }
    }
}
func TestLessonJSONLimitAndMediaErrors(t *testing.T) {
    r:=httptest.NewRequest("POST","/",strings.NewReader(`{"sku":"`+strings.Repeat("x",5000)+`","quantity":2}`)); r.Header.Set("Content-Type","application/json")
    _,err:=DecodeCreate(httptest.NewRecorder(),r); var large *http.MaxBytesError
    if !errors.As(err,&large) { t.Fatalf("size error lost: %v",err) }
    r=httptest.NewRequest("POST","/",strings.NewReader(`{}`)); r.Header.Set("Content-Type","text/plain")
    body:=&trackedBody{Reader:strings.NewReader(`{}`)}; r.Body=body
    if _,err=DecodeCreate(httptest.NewRecorder(),r); !errors.Is(err,ErrMediaType) { t.Fatal("media category lost") }
    if !body.closed { t.Fatal("helper did not close body on media rejection") }
}
