import { useMemo, useState } from "react";
import { useSendTransaction, useWallets } from "@privy-io/react-auth";
import { formatUnits, isAddress, parseUnits } from "viem";
import { showErrorToast, showSuccessToast } from "../ui/custom-toast";

const PUSD_DECIMALS = 18;

type WalletWithBalance = {
  address: string;
  balance?: bigint;
};

const HomeWallet = () => {
  const { wallets } = useWallets();
  const { sendTransaction } = useSendTransaction();
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("1");
  const [isSending, setIsSending] = useState(false);

  const primaryWallet = useMemo(() => {
    return wallets[0] as (typeof wallets)[number] | undefined;
  }, [wallets]);

  const balanceText = useMemo(() => {
    const wallet = primaryWallet as WalletWithBalance | undefined;
    if (!wallet || wallet.balance === undefined) {
      return "—";
    }

    try {
      return formatUnits(wallet.balance, PUSD_DECIMALS);
    } catch {
      return wallet.balance.toString();
    }
  }, [primaryWallet]);

  const handleCopyAddress = async () => {
    if (!primaryWallet?.address) {
      showErrorToast("No Payy wallet available");
      return;
    }

    try {
      await navigator.clipboard.writeText(primaryWallet.address);
      showSuccessToast("Wallet address copied");
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to copy wallet address");
    }
  };

  const handleSend = async () => {
    if (!primaryWallet?.address) {
      showErrorToast("No Payy wallet available");
      return;
    }

    if (!isAddress(sendTo)) {
      showErrorToast("Enter a valid Payy address");
      return;
    }

    if (!sendAmount || Number(sendAmount) <= 0) {
      showErrorToast("Enter a valid PUSD amount");
      return;
    }

    try {
      setIsSending(true);
      const value = parseUnits(sendAmount, PUSD_DECIMALS);
      const result = await sendTransaction(
        {
          to: sendTo,
          value,
        },
        { address: primaryWallet.address }
      );

      const tx = typeof result === "string" ? result : JSON.stringify(result);
      showSuccessToast(`PUSD sent: ${tx.slice(0, 20)}...`);
      setSendTo("");
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to send PUSD");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="py-4 my-4">
      <div className="rounded-2xl border border-[#E2E3F0] bg-white p-6 shadow-sm">
        <div className="text-sm text-[#6B7280] mb-2">PUSD balance</div>
        <div className="text-4xl font-semibold tracking-tight text-[#040217]">
          {balanceText} PUSD
        </div>

        <div className="mt-6 grid gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Send to Payy address
            </label>
            <input
              value={sendTo}
              onChange={(e) => setSendTo(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-[#E2E3F0] rounded-md bg-white text-black focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Amount (PUSD)
            </label>
            <input
              value={sendAmount}
              onChange={(e) => setSendAmount(e.target.value)}
              placeholder="1"
              inputMode="decimal"
              className="w-full px-3 py-2 border border-[#E2E3F0] rounded-md bg-white text-black focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              className="button-primary"
              onClick={handleSend}
              disabled={!primaryWallet || isSending}
            >
              {isSending ? "Sending..." : "Send"}
            </button>
            <button
              className="button"
              onClick={handleCopyAddress}
              disabled={!primaryWallet}
            >
              Receive
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E3F0] bg-white p-6 shadow-sm mt-4">
        <div className="text-sm text-[#6B7280] mb-2">Receive PUSD</div>
        <div className="text-sm break-all text-[#040217] mb-4">
          {primaryWallet?.address || "No Payy wallet available"}
        </div>
        <button
          className="button"
          onClick={handleCopyAddress}
          disabled={!primaryWallet}
        >
          Copy wallet address
        </button>
      </div>
    </div>
  );
};

export default HomeWallet;
