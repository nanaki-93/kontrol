package lesson
import ("context"; "errors"; "net/http"; "testing"; "time")
func TestLessonShutdownOwnership(t *testing.T) {
    done:=make(chan struct{}); stopped:=false
    ctx,cancel:=context.WithTimeout(context.Background(), time.Second); defer cancel()
    if err:=Drain(ctx, &http.Server{}, func(){ stopped=true; close(done) }, done); err!=nil || !stopped { t.Fatalf("shutdown: %v", err) }
}
func TestLessonShutdownBudget(t *testing.T) {
    ctx,cancel:=context.WithCancel(context.Background()); cancel()
    stopped:=false
    err:=Drain(ctx, &http.Server{}, func(){ stopped=true }, make(chan struct{}))
    if !errors.Is(err,context.Canceled) || !stopped { t.Fatal("budget exhaustion or worker cancellation lost") }
}
