package lesson
import ("context"; "errors"; "testing")
type fakeStock struct { calls int; ctx context.Context; err error }
func (f *fakeStock) Reserve(ctx context.Context, sku string, quantity int) error { f.calls++; f.ctx = ctx; return f.err }
func TestLessonPackageBoundary(t *testing.T) {
    dependencyErr := errors.New("store unavailable")
    stock := &fakeStock{err: dependencyErr}
    service := NewService(stock)
    if service.Reserve(context.Background(), "", 1) == nil || stock.calls != 0 { t.Fatal("invalid input reached storage") }
    ctx, cancel := context.WithCancel(context.Background()); cancel()
    if !errors.Is(service.Reserve(ctx, "A", 1), context.Canceled) || stock.calls != 0 { t.Fatal("canceled call reached storage") }
    ctx = context.WithValue(context.Background(), struct{}{}, "trace")
    if !errors.Is(service.Reserve(ctx, "A", 1), dependencyErr) || stock.ctx != ctx || stock.calls != 1 { t.Fatal("context or error contract lost") }
}
