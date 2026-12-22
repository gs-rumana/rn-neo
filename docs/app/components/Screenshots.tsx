const SIZES = '(min-width: 768px) 360px, 52vw';

function Phone({ theme, className }: { theme: 'light' | 'dark'; className: string }) {
  const src = `/hero/rn-neo-${theme}`;
  return (
    <img
      src={`${src}@1x.webp`}
      srcSet={`${src}@1x.webp 541w, ${src}@2x.webp 1081w`}
      sizes={SIZES}
      width={541}
      height={676}
      alt={`RN Neo cards, badges, buttons, inputs, checkboxes, radios and switches in the ${theme} theme`}
      className={`absolute h-auto w-[51%] [filter:drop-shadow(6px_6px_0_#000)] ${className}`}
    />
  );
}

/** The example app in both built-in themes, in the landing page's yellow frame. */
export function Screenshots() {
  return (
    <div className="not-prose relative my-6 aspect-[8/5] overflow-hidden border-2 border-border bg-secondary shadow-[4px_4px_0_0_var(--border)]">
      <Phone theme="light" className="top-[6%] left-[1.5%]" />
      <Phone theme="dark" className="top-[6%] right-[2.5%]" />
    </div>
  );
}
