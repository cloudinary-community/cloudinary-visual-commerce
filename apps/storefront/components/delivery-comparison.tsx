import type { DeliveryMode } from "@/lib/delivery";

const modes = ["original", "optimized"] as const;
const settings = [
  { label: "Format & quality", original: "No SDK changes", optimized: "Automatic" },
  { label: "Image width", original: "No SDK resize", optimized: "Layout-matched" },
  { label: "Delivered bytes", original: "Measured below ↓", optimized: "Measured below ↓" },
] as const;

export function DeliveryComparison({ mode }: { mode: DeliveryMode }) {
  return (
    <div className="mt-7">
      <p className="mb-3 text-sm text-ink-muted">
        Viewing: <strong className="capitalize text-ink" data-testid="delivery-mode">{mode}</strong>
      </p>
      <table className="w-full table-fixed border-collapse text-left text-xs leading-5 sm:text-sm">
        <caption className="sr-only">Delivery settings comparison</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[34%] border-y border-line py-3 pr-2 font-semibold">Setting</th>
            {modes.map((column) => (
              <th
                key={column}
                scope="col"
                className={`border-y border-line px-2 py-3 font-semibold ${mode === column ? "bg-brand text-white" : "bg-soft text-ink"}`}
              >
                <span>{column === "original" ? "Original" : "Optimized"}</span>
                <span className="block text-[10px] font-normal leading-4">{mode === column ? "Viewing now" : "Alternative"}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {settings.map((setting) => (
            <tr key={setting.label}>
              <th scope="row" className="border-b border-line py-3 pr-2 font-normal text-ink-muted">{setting.label}</th>
              {modes.map((column) => (
                <td key={column} className={`border-b border-line px-2 py-3 align-top ${mode === column ? "bg-soft font-medium" : "text-ink-muted"}`}>
                  {setting[column]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs leading-6 text-ink-muted">Settings are compared here. See this visit’s actual image-body sizes and the repeatable benchmark below.</p>
    </div>
  );
}
