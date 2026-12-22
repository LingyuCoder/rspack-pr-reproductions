use rspack_dojang::{Dojang, dojang::DojangOptions};
use serde_json::{Value, json};

fn render(template: &str) -> Value {
    let name = "template_content.html";
    let mut engine = Dojang::new();
    engine.with_options(DojangOptions {
        escape: "-".into(),
        unescape: "=".into(),
    });
    if let Err(error) = engine.add_with_option(name.into(), template.into()) {
        return json!({ "addError": error });
    }
    json!({ "rendered": engine.render(name, json!({})).unwrap() })
}

fn main() {
    let results = json!({
        "folder": render(r#"<script>const dir = "<%="C:\\café\\"%>";</script>"#),
        "noTrailingSlash": render(r#"<%="C:\\café"%>"#),
        "escapedQuote": render(r#"<%="a\"b"%>"#),
        "asciiFolder": render(r#"<%="C:\\cafe\\"%>"#),
    });
    println!("{results}");
}
