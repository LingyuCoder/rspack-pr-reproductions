import config from "./config.cjs";

config.extra = 2;
if ("extra" in config) {
  console.log(config.extra);
} else {
  console.log("fallback");
}
