package lesson
import ("context"; "errors"; "sync/atomic"; "testing"; "time")
func TestLessonWorkerCeilingAndCompletion(t *testing.T) {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second); defer cancel()
    started := make(chan struct{}, 100); release := make(chan struct{})
    var active, peak, completed atomic.Int64
    jobs := make([]int, 100)
    result := make(chan error, 1)
    go func() { result <- Run(ctx, jobs, 4, func(ctx context.Context, _ int) error {
        count := active.Add(1); defer active.Add(-1)
        for old := peak.Load(); count > old; old = peak.Load() { if peak.CompareAndSwap(old, count) { break } }
        started <- struct{}{}
        select { case <-release: completed.Add(1); return nil; case <-ctx.Done(): return ctx.Err() }
    }) }()
    for i:=0; i<4; i++ { select { case <-started: case <-ctx.Done(): t.Fatal("workers did not start") } }
    if peak.Load() != 4 { t.Fatalf("peak=%d", peak.Load()) }
    close(release)
    select { case err:=<-result: if err != nil { t.Fatal(err) }; case <-ctx.Done(): t.Fatal("run did not finish") }
    if completed.Load() != 100 || peak.Load() > 4 || active.Load() != 0 { t.Fatal("worker budget or completion violated") }
}
func TestLessonWorkerFailureAndCancellation(t *testing.T) {
    boom := errors.New("dependency failed")
    if !errors.Is(Run(context.Background(), []int{1,2,3}, 2, func(context.Context,int) error { return boom }), boom) { t.Fatal("worker error lost") }
    if Run(context.Background(), nil, 0, func(context.Context,int) error { return nil }) == nil { t.Fatal("invalid worker count accepted") }
    ctx,cancel:=context.WithCancel(context.Background()); cancel()
    if !errors.Is(Run(ctx, []int{1,2}, 2, func(ctx context.Context,_ int) error { return ctx.Err() }), context.Canceled) { t.Fatal("cancellation lost") }
    if err:=Run(context.Background(), nil, 2, func(context.Context,int) error { return nil }); err!=nil { t.Fatal(err) }
}
