package lesson
import "testing"
func TestLessonSnapshotOwnership(t *testing.T) {
    source := []string{"A", "B"}
    snapshot := SnapshotIDs(source)
    snapshot[0] = "independent"
    if source[0] != "A" { t.Fatal("snapshot aliases source") }
    borrowed := BorrowIDs(source); borrowed[1] = "changed"
    if source[1] != "changed" { t.Fatal("borrow contract changed") }
    if SnapshotIDs(nil) != nil { t.Fatal("nil contract changed") }
    if len(SnapshotIDs([]string{})) != 0 { t.Fatal("empty snapshot") }
}
