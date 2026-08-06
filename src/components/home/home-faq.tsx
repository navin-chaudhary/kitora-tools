import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Are these tools free?",
    a: "Yes. Kitora tools are free to use. AI features require you to configure your own API keys if you self-host.",
  },
  {
    q: "Do you store my input?",
    a: "Most tools process data in your browser. Favorites and recent tools are saved locally. Server APIs only receive data you explicitly submit for AI or network checks.",
  },
  {
    q: "Which tools use AI?",
    a: "Only tools marked with an AI badge. They call a selectable provider (OpenAI, Groq, or Gemini). All other tools work instantly without AI.",
  },
  {
    q: "Can I use Kitora commercially?",
    a: "Yes — use the output for personal or commercial projects. Review the Terms page for full details.",
  },
];

export function HomeFaq() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h2 className="mb-2 text-3xl font-semibold tracking-tight">Frequently asked questions</h2>
      <p className="mb-8 text-muted-foreground">Quick answers about privacy, AI, and usage.</p>
      <Accordion type="single" collapsible className="w-full">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`item-${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
