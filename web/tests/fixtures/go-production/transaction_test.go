package lesson
import ("context"; "errors"; "strings"; "testing"; "time")
func TestLessonTransactionSuccess(t *testing.T){
    state:=&sqlState{};db:=openFixture(t,state);ctx,cancel:=context.WithTimeout(context.Background(),time.Second);defer cancel()
    if err:=Reserve(ctx,db,"A",1,"E1");err!=nil{t.Fatal(err)}
    if state.commits!=1 || state.rollbacks!=0 || len(state.calls)!=2 || !strings.Contains(state.calls[0],"available >= $1") || !strings.Contains(state.calls[1],"INSERT INTO outbox"){t.Fatalf("wrong transaction flow: %+v",state)}
}
func TestLessonTransactionRejectsAndRollsBack(t *testing.T){
    for _,tc:=range []struct{ state sqlState; unavailable bool }{{sqlState{rows:[]int64{0}},true},{sqlState{failAt:2},false}}{
        state:=tc.state;db:=openFixture(t,&state)
        err:=Reserve(context.Background(),db,"A",1,"E1")
        if err==nil || state.commits!=0 || state.rollbacks!=1{t.Fatalf("partial flow: %+v %v",state,err)}
        if tc.unavailable && !errors.Is(err,ErrUnavailable){t.Fatal("stock conflict lost")}
    }
    state:=&sqlState{};db:=openFixture(t,state)
    if Reserve(context.Background(),db,"A",0,"E1")==nil || state.begins!=0{t.Fatal("invalid quantity began a transaction")}
}
func TestLessonCommitErrorPreserved(t *testing.T){
    uncertain:=errors.New("commit observation failed");state:=&sqlState{commitErr:uncertain};db:=openFixture(t,state)
    if !errors.Is(Reserve(context.Background(),db,"A",1,"E1"),uncertain){t.Fatal("uncertain commit error lost")}
}
