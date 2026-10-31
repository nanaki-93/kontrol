package lesson
import "testing"
func TestLessonCanonicalQuantity(t *testing.T) {
    for _,tc:=range []struct{ raw string; value int }{{"1",1},{"42",42},{"100",100}} {
        value,err:=ParseQuantity(tc.raw); if err!=nil || value!=tc.value { t.Fatalf("%q: %d %v",tc.raw,value,err) }
    }
    for _,raw:=range []string{"","0","-1","+1","01","101"," 1","1 ","1.0","１","999999999999999999999999999999"} {
        if _,err:=ParseQuantity(raw); err==nil { t.Fatalf("accepted %q",raw) }
    }
}
