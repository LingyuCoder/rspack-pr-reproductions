use rspack_dojang::{Dojang, dojang::DojangOptions};
use serde_json::{Value, json};

fn render(iterable: &str) -> Value {
    let name = "template_content.html";
    let template = format!("<% for x in {iterable} {{ %><%= x %><% }} %>");
    let mut engine = Dojang::new();
    engine.with_options(DojangOptions {
        escape: "-".into(),
        unescape: "=".into(),
    });
    if let Err(error) = engine.add_with_option(name.into(), template) {
        return json!({ "addError": error });
    }
    let params = json!({
        "arr": ["A", "B"],
        "htmlRspackPlugin": { "files": { "js": ["main.js"] } },
    });
    json!({ "rendered": engine.render(name, params).unwrap() })
}

fn main() {
    let results = json!({
        "array": render("arr"),
        "arrayGrouped": render("(arr)"),
        "files": render("htmlRspackPlugin.files.js"),
        "filesGrouped": render("(htmlRspackPlugin.files.js)"),
        "range": render("range(3)"),
        "rangeGrouped": render("(range(3))"),
    });
    println!("{results}");
}
