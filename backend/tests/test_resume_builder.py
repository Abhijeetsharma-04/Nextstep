from app.routes.api import clean_builder


def test_builder_fields_are_saved_and_limited():
    out = clean_builder({"template": "ats", "sections": ["bad", {"type": "experience", "items": [{"title": "x" * 500}, 3]}] + [{}] * 30, "isAdmin": True})
    assert out["template"] == "ats" and "isAdmin" not in out
    assert len(out["sections"]) == 15
    assert len(out["sections"][0]["items"]) == 1 and len(out["sections"][0]["items"][0]["title"]) == 160
