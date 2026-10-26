// content/*.md loads as a string (next.config.ts turbopack rule)
declare module "*.md" {
  const text: string
  export default text
}
