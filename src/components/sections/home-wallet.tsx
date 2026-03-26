import { useCallback, useEffect, useMemo, useState } from "react";
import { useWallets } from "@privy-io/react-auth";
import { formatUnits, isAddress, parseUnits, toHex } from "viem";
import { showErrorToast, showSuccessToast } from "../ui/custom-toast";

const PUSD_DECIMALS = 18;
const PAYY_RPC_URL = "/moneyy-wallet/rpc";

const HomeWallet = () => {
  const { wallets } = useWallets();
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("1");
  const [isSending, setIsSending] = useState(false);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);

  const primaryWallet = useMemo(() => {
    return (
      wallets.find((wallet) => wallet.walletClientType === "privy") ||
      wallets.find((wallet) => wallet.walletClientType === "privy_v2") ||
      wallets[0]
    );
  }, [wallets]);

  const fetchBalance = useCallback(async () => {
    if (!primaryWallet?.address) {
      setBalance(null);
      return;
    }

    try {
      setIsLoadingBalance(true);
      const response = await fetch(PAYY_RPC_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_getBalance",
          params: [primaryWallet.address, "latest"],
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error.message || "Failed to fetch balance");
      }

      setBalance(BigInt(data.result));
    } catch (error) {
      console.log(error);
      setBalance(null);
      showErrorToast("Failed to load Payy balance from RPC");
    } finally {
      setIsLoadingBalance(false);
    }
  }, [primaryWallet?.address]);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  const balanceText = useMemo(() => {
    if (isLoadingBalance) {
      return "Loading...";
    }

    if (balance === null) {
      return "—";
    }

    try {
      return formatUnits(balance, PUSD_DECIMALS);
    } catch {
      return balance.toString();
    }
  }, [balance, isLoadingBalance]);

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
      const embeddedWallet =
        wallets.find(
          (wallet) =>
            wallet.address === primaryWallet.address &&
            (wallet.walletClientType === "privy" ||
              wallet.walletClientType === "privy_v2")
        ) ||
        wallets.find(
          (wallet) =>
            wallet.walletClientType === "privy" ||
            wallet.walletClientType === "privy_v2"
        );

      if (!embeddedWallet || !("getEthereumProvider" in embeddedWallet)) {
        throw new Error(
          `No embedded Payy wallet provider available (wallet type: ${String(primaryWallet.walletClientType)})`
        );
      }

      const provider = await (embeddedWallet as any).getEthereumProvider();
      const value = parseUnits(sendAmount, PUSD_DECIMALS);

      const gasPriceResponse = await fetch(PAYY_RPC_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_gasPrice",
          params: [],
        }),
      });
      const gasPriceData = await gasPriceResponse.json();
      const suggestedGasPrice = gasPriceData?.result
        ? BigInt(gasPriceData.result)
        : 1_000_000_000n;
      const boostedGasPrice = suggestedGasPrice * 2n;

      const nonceResponse = await fetch(PAYY_RPC_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_getTransactionCount",
          params: [primaryWallet.address, "pending"],
        }),
      });
      const nonceData = await nonceResponse.json();
      const nonceHex = nonceData?.result || "0x0";

      const rawTx = await provider.request({
        method: "eth_signTransaction",
        params: [
          {
            from: primaryWallet.address,
            to: sendTo,
            value: toHex(value),
            chainId: toHex(7298),
            gas: toHex(21000n),
            gasPrice: toHex(boostedGasPrice),
            nonce: nonceHex,
          },
        ],
      });

      const broadcastResponse = await fetch(PAYY_RPC_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_sendRawTransaction",
          params: [rawTx],
        }),
      });
      const broadcastData = await broadcastResponse.json();
      if (broadcastData.error) {
        throw new Error(broadcastData.error.message || "Broadcast failed");
      }

      const txHash = broadcastData.result;
      showSuccessToast(`PUSD sent: ${String(txHash).slice(0, 20)}...`);
      setSendTo("");
      await fetchBalance();
    } catch (error) {
      console.log(error);
      const message = error instanceof Error ? error.message : String(error);
      showErrorToast(`Failed to send PUSD: ${message}`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="py-4 my-4">
      <div className="rounded-2xl border border-[#E2E3F0] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-2">
          <div className="text-sm text-[#6B7280]">PUSD balance</div>
          <button
            className="button"
            onClick={fetchBalance}
            disabled={!primaryWallet || isLoadingBalance}
          >
            {isLoadingBalance ? "Refreshing..." : "Refresh"}
          </button>
        </div>
        <div className="text-4xl font-semibold tracking-tight text-[#040217]">
          {balanceText} {isLoadingBalance ? "" : "PUSD"}
        </div>
        <div className="text-xs text-[#6B7280] mt-3 break-all">
          Active wallet: {primaryWallet?.address || "No Payy wallet available"}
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
