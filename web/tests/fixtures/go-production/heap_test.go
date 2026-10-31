package lesson
import "testing"
func TestLessonRetainedPrefixOwnership(t *testing.T) {
    input:=[]byte("abcdef")
    view,err:=PrefixView(input,2); if err!=nil { t.Fatal(err) }
    owned,err:=PrefixCopy(input,2); if err!=nil { t.Fatal(err) }
    input[0]='z'
    if string(view)!="zb" || string(owned)!="ab" { t.Fatal("prefix ownership contract violated") }
    for _,size:=range []int{-1,7} { if _,err:=PrefixCopy(input,size);err==nil { t.Fatal("invalid bound accepted") } }
}
