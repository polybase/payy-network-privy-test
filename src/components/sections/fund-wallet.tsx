import { useState, useMemo, useEffect } from "react";
import {
  useFundWallet as useFundWalletEvm,
  useWallets as useWalletsEvm,
} from "@privy-io/react-auth";
import Section from "../reusables/section";
import { showErrorToast } from "../ui/custom-toast";

type WalletInfo = {
  address: string;
  type: "ethereum";
  name: string;
};

const FundWallet = () => {
  const { wallets: walletsEvm } = useWalletsEvm();
  const { fundWallet: fundWalletEvm } = useFundWalletEvm();

  const allWallets = useMemo((): WalletInfo[] => {
    return walletsEvm.map((wallet) => ({
      address: wallet.address,
      type: "ethereum" as const,
      name: wallet.address,
    }));
  }, [walletsEvm]);

  const [selectedWallet, setSelectedWallet] = useState<WalletInfo | null>(null);

  useEffect(() => {
    if (allWallets.length > 0 && !selectedWallet) {
      setSelectedWallet(allWallets[0]);
    }
  }, [allWallets, selectedWallet]);

  const fundWalletEvmHandler = () => {
    if (!selectedWallet) {
      showErrorToast("Please select a Payy wallet");
      return;
    }
    try {
      fundWalletEvm({
        address: selectedWallet.address,
        options: {
          amount: "1",
          asset: "native-currency",
        },
      });
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to fund wallet. Please try again.");
    }
  };

  const availableActions = [
    {
      name: "Fund PUSD (Payy)",
      function: fundWalletEvmHandler,
      disabled: !selectedWallet,
    },
  ];

  return (
    <Section
      name="Fund wallet"
      description={
        "Fund a Payy wallet. This app is locked to Payy as its only network."
      }
      filepath="src/components/sections/fund-wallet"
      actions={availableActions}
    >
      <div className="mb-4">
        <label
          htmlFor="fund-wallet-select"
          className="block text-sm font-medium mb-2"
        >
          Select wallet:
        </label>
        <div className="relative">
          <select
            id="fund-wallet-select"
            value={selectedWallet?.address || ""}
            onChange={(e) => {
              const wallet = allWallets.find(
                (w) => w.address === e.target.value
              );
              setSelectedWallet(wallet || null);
            }}
            className="w-full pl-3 pr-8 py-2 border border-[var(--border)] rounded-md bg-[var(--surface-elevated)] text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] appearance-none"
          >
            {allWallets.length === 0 ? (
              <option value="">No wallets available</option>
            ) : (
              <>
                <option value="">Select a wallet</option>
                {allWallets.map((wallet) => (
                  <option key={wallet.address} value={wallet.address}>
                    {wallet.address} [payy]
                  </option>
                ))}
              </>
            )}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
            <svg
              className="w-4 h-4 text-[var(--muted)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>
    </Section>
  );
};

export default FundWallet;
