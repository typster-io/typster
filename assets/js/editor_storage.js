// Read preferences saved before the rename until the user next changes them.
export function readEditorPreference(key) {
  return localStorage.getItem(key) ?? localStorage.getItem(key.replace(/^asler:/, "typster:"))
}
