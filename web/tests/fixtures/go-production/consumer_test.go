package lesson
import ("context"; "strings"; "testing")
func TestLessonConsumerNewAndDuplicate(t *testing.T){
    for _,duplicate:=range []bool{false,true}{
        state:=&sqlState{};if duplicate{state.rows=[]int64{0}}
        db:=openFixture(t,state);if err:=ApplyConfirmed(context.Background(),db,"E1","O1");err!=nil{t.Fatal(err)}
        want:=2;if duplicate{want=1}
        if len(state.calls)!=want || state.commits!=1 || state.rollbacks!=0{t.Fatalf("duplicate=%v flow=%+v",duplicate,state)}
        if !strings.Contains(state.calls[0],"ON CONFLICT DO NOTHING"){t.Fatal("missing durable claim")}
    }
}
func TestLessonConsumerFailedEffectRollsBackClaim(t *testing.T){
    for _,state:=range []*sqlState{{failAt:2},{rows:[]int64{1,0}}}{
        db:=openFixture(t,state);if err:=ApplyConfirmed(context.Background(),db,"E1","O1");err==nil{t.Fatal("failed effect accepted")}
        if state.commits!=0 || state.rollbacks!=1{t.Fatalf("claim not rolled back: %+v",state)}
    }
}
