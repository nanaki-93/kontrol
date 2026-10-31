package lesson
import ("sync"; "testing")
func TestLessonRegistryOwnershipAndPublication(t *testing.T) {
    var registry Registry
    source:=map[string]string{"a":"old", "b":"old"}; registry.Replace(source); source["a"]="external"
    snapshot:=registry.Snapshot(); snapshot["a"]="external"
    if registry.Snapshot()["a"]!="old" { t.Fatal("mutable state escaped") }
    var wg sync.WaitGroup
    for i:=0;i<8;i++ { wg.Add(1); go func(i int) { defer wg.Done(); for j:=0;j<200;j++ {
        if i%2==0 { registry.Replace(map[string]string{"a":"new", "b":"new"}) } else {
            value:=registry.Snapshot(); if value["a"]!=value["b"] { t.Error("incomplete configuration observed") }; value["a"]="local"
        }
    } }(i) }
    wg.Wait()
}
