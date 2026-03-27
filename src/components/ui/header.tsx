import { ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/16/solid";

export function Header() {
  return (
    <header className="h-[60px] flex flex-row justify-between items-center px-6 border-b border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]">
      <div className="flex flex-row items-center gap-3 h-[26px]">
        <div className="text-[22px] font-semibold tracking-tight text-[var(--foreground)]">
          Moneyy Wallet
        </div>

        <div className="text-medium flex h-[22px] items-center justify-center rounded-[11px] border border-primary px-[0.375rem] text-[0.75rem] text-primary">
          Payy Testnet
        </div>
      </div>

      <div className="flex flex-row justify-end items-center gap-4 h-9">
        <a
          className="text-primary flex flex-row items-center gap-1 cursor-pointer"
          href="https://docs.payy.network"
          target="_blank"
          rel="noreferrer"
        >
          Payy Docs <ArrowUpRightIcon className="h-4 w-4" strokeWidth={2} />
        </a>

        <a
          className="text-primary flex flex-row items-center gap-1 cursor-pointer"
          href="https://blockscout.testnet.payy.network/"
          target="_blank"
          rel="noreferrer"
        >
          Block Explorer <ArrowUpRightIcon className="h-4 w-4" strokeWidth={2} />
        </a>

        <button className="button-primary rounded-full hidden md:block">
          <a
            className="flex flex-row items-center gap-2"
            href="https://dashboard.privy.io/"
            target="_blank"
            rel="noreferrer"
          >
            <span> Auth dashboard</span>
            <ArrowRightIcon className="h-4 w-4" strokeWidth={2} />
          </a>
        </button>
      </div>
    </header>
  );
}
