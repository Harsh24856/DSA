declare module "vanta/dist/vanta.net.min" {
  const NET: (options: Record<string, unknown> & { el: HTMLElement }) => { destroy: () => void };
  export default NET;
}
