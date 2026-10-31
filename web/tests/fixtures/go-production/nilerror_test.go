package lesson
import ("errors"; "testing")
func TestLessonNilContract(t *testing.T) {
    if ValidateName("Ada") != nil { t.Fatal("successful validation returned an error") }
    var field *ValidationError
    if !errors.As(ValidateName("  "), &field) || field.Field != "name" { t.Fatal("validation error contract lost") }
    pitfall := TypedNilPitfall()
    if pitfall == nil { t.Fatal("fixture must expose typed nil") }
    field = &ValidationError{Field:"sentinel"}
    if !errors.As(pitfall, &field) || field != nil { t.Fatal("expected nil pointer inside typed interface") }
}
