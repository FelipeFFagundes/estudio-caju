// Swaps every zero for the oval one (see .zero in site.css). VoiceOver reads the pieces as one text because of the role.
export function Algarismos({ children }: { children: string }) {
  return (
    <span role="text">
      {children.split(/(0)/).map((parte, i) => (parte === '0' ? <span key={i} className="zero">0</span> : parte))}
    </span>
  );
}
