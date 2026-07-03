import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Calculator, Percent, Calendar, FileText, Info, Building } from "lucide-react";
import { AmortizationRow } from "../types";

export default function MortgageSimulator() {
  const [propertyValue, setPropertyValue] = useState<number>(650000);
  const [downPayment, setDownPayment] = useState<number>(130000); // 20% by default
  const [termYears, setTermYears] = useState<number>(30);
  const [annualRate, setAnnualRate] = useState<number>(10.2); // Typical Brazilian Selic/TR indexed rate
  const [system, setSystem] = useState<"SAC" | "PRICE">("SAC");
  const [schedule, setSchedule] = useState<AmortizationRow[]>([]);
  const [totalInterest, setTotalInterest] = useState<number>(0);
  const [totalAmount, setTotalAmount] = useState<number>(0);

  // Validate and sync down payment (min 10%, recommended 20%)
  const minDownPayment = propertyValue * 0.1;

  useEffect(() => {
    const principal = propertyValue - downPayment;
    if (principal <= 0) {
      setSchedule([]);
      setTotalInterest(0);
      setTotalAmount(0);
      return;
    }

    const months = termYears * 12;
    const monthlyRate = annualRate / 100 / 12;
    let tempSchedule: AmortizationRow[] = [];
    let accumInterest = 0;

    if (system === "SAC") {
      // SAC: Constant amortization
      const amortization = principal / months;
      let balance = principal;

      for (let i = 1; i <= months; i++) {
        const interest = balance * monthlyRate;
        const installment = amortization + interest;
        balance -= amortization;

        accumInterest += interest;

        // Save only first 12, then every year, and the final installment to save rendering performance
        if (i <= 12 || i % 12 === 0 || i === months) {
          tempSchedule.push({
            period: i,
            installment,
            interest,
            amortization,
            balance: Math.max(0, balance),
          });
        }
      }
    } else {
      // PRICE: Constant installment
      const monthlyRateCalc = monthlyRate === 0 ? 0.0000001 : monthlyRate;
      const installment =
        (principal * monthlyRateCalc * Math.pow(1 + monthlyRateCalc, months)) /
        (Math.pow(1 + monthlyRateCalc, months) - 1);
      let balance = principal;

      for (let i = 1; i <= months; i++) {
        const interest = balance * monthlyRateCalc;
        const amortization = installment - interest;
        balance -= amortization;

        accumInterest += interest;

        if (i <= 12 || i % 12 === 0 || i === months) {
          tempSchedule.push({
            period: i,
            installment,
            interest,
            amortization,
            balance: Math.max(0, balance),
          });
        }
      }
    }

    setSchedule(tempSchedule);
    setTotalInterest(accumInterest);
    setTotalAmount(principal + accumInterest);
  }, [propertyValue, downPayment, termYears, annualRate, system]);

  const handlePropertyValueChange = (value: number) => {
    setPropertyValue(value);
    // Maintain same percentage of down payment roughly
    const ratio = downPayment / propertyValue;
    setDownPayment(Math.round(value * (isNaN(ratio) ? 0.2 : ratio)));
  };

  const formatBRL = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const financedValue = Math.max(0, propertyValue - downPayment);
  const firstInstallment = schedule[0]?.installment || 0;
  const lastInstallment = system === "SAC" ? (schedule[schedule.length - 1]?.installment || 0) : firstInstallment;

  return (
    <div className="space-y-8" id="mortgage-simulator-view">
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-800">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-slate-950 text-xl">Simulador de Financiamento Habitacional</h2>
            <p className="text-sm text-slate-500">Compare sistemas de financiamento imobiliário e planeje sua compra na serra</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls column */}
          <div className="space-y-5 lg:col-span-1">
            <h3 className="font-sans font-semibold text-slate-900 text-sm border-b border-slate-100 pb-2">Variáveis de Entrada</h3>

            {/* Property Value */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Valor do Imóvel</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-xs">R$</span>
                <input
                  type="number"
                  value={propertyValue}
                  onChange={(e) => handlePropertyValueChange(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2.5 pl-9 pr-4 text-xs font-medium text-slate-950 outline-hidden"
                />
              </div>
            </div>

            {/* Down Payment */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Valor da Entrada</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-xs">R$</span>
                <input
                  type="number"
                  min={minDownPayment}
                  max={propertyValue * 0.95}
                  value={downPayment}
                  onChange={(e) => setDownPayment(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2.5 pl-9 pr-4 text-xs font-medium text-slate-950 outline-hidden"
                />
              </div>
              <div className="flex justify-between items-center mt-1 text-[10px] text-slate-500">
                <span>Mínimo sugerido (10%): {formatBRL(propertyValue * 0.1)}</span>
                <span className="font-bold text-emerald-700">{Math.round((downPayment / propertyValue) * 100)}% do imóvel</span>
              </div>
            </div>

            {/* Financing Term (Years) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tempo de Financiamento</label>
              <select
                value={termYears}
                onChange={(e) => setTermYears(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-950 outline-hidden"
              >
                <option value={10}>10 anos (120 meses)</option>
                <option value={15}>15 anos (180 meses)</option>
                <option value={20}>20 anos (240 meses)</option>
                <option value={25}>25 anos (300 meses)</option>
                <option value={30}>30 anos (360 meses)</option>
                <option value={35}>35 anos (420 meses)</option>
              </select>
            </div>

            {/* Annual Interest Rate */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Taxa de Juros Nominal (% a.a.)</label>
              <div className="relative">
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-xs">%</span>
                <input
                  type="number"
                  step="0.05"
                  min="4"
                  max="20"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2.5 pl-4 pr-9 text-xs font-medium text-slate-950 outline-hidden"
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Média atual de mercado: ~9.5% a 11.5% ao ano</span>
            </div>

            {/* Amortization System Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Sistema de Amortização</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSystem("SAC")}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                    system === "SAC"
                      ? "bg-slate-950 border-slate-950 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  SAC (Decrescente)
                </button>
                <button
                  type="button"
                  onClick={() => setSystem("PRICE")}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                    system === "PRICE"
                      ? "bg-slate-950 border-slate-950 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  PRICE (Prestações Fixas)
                </button>
              </div>
            </div>
          </div>

          {/* Results Summary and Breakdown */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-sans font-semibold text-slate-900 text-sm border-b border-slate-100 pb-2">Análise do Financiamento</h3>

            {/* Key statistics row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <span className="text-[11px] font-medium text-slate-500 block mb-1">Valor Financiado</span>
                <span className="text-lg font-bold font-mono text-slate-950">{formatBRL(financedValue)}</span>
                <span className="text-[10px] text-slate-400 mt-1">
                  ({Math.round((financedValue / propertyValue) * 100)}% do valor total)
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <span className="text-[11px] font-medium text-slate-500 block mb-1">Primeira Parcela</span>
                <span className="text-lg font-bold font-mono text-emerald-800">{formatBRL(firstInstallment)}</span>
                <span className="text-[10px] text-slate-400 mt-1">Vence em 30 dias</span>
              </div>

              {system === "SAC" ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                  <span className="text-[11px] font-medium text-slate-500 block mb-1">Última Parcela</span>
                  <span className="text-lg font-bold font-mono text-emerald-800">{formatBRL(lastInstallment)}</span>
                  <span className="text-[10px] text-slate-400 mt-1">Parcela decrescente ao longo dos anos</span>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                  <span className="text-[11px] font-medium text-slate-500 block mb-1">Parcela Fixa</span>
                  <span className="text-lg font-bold font-mono text-slate-900">{formatBRL(firstInstallment)}</span>
                  <span className="text-[10px] text-slate-400 mt-1">Mesmo valor até o final</span>
                </div>
              )}
            </div>

            {/* Cost analysis */}
            <div className="p-5 rounded-2xl bg-slate-950 text-white grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-slate-300">Total Pago de Juros</span>
                <div className="text-xl md:text-2xl font-bold font-mono text-amber-400">{formatBRL(totalInterest)}</div>
                <span className="text-[10px] text-slate-400 block leading-normal">
                  Custo pago unicamente pelo juro emprestado pelo banco
                </span>
              </div>
              <div className="space-y-1 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
                <span className="text-xs text-slate-300">Total do Financiamento + Entrada</span>
                <div className="text-xl md:text-2xl font-bold font-mono text-white">{formatBRL(totalAmount + downPayment)}</div>
                <span className="text-[10px] text-slate-400 block leading-normal">
                  Soma de todas as prestações acrescido do valor de entrada
                </span>
              </div>
            </div>

            {/* Helpful Guide Cards */}
            <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-50/80 flex items-start gap-3">
              <Info className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-950 block mb-1">Dica de Financiamento na Serra:</span>
                O sistema **SAC** costuma ser mais vantajoso a longo prazo pois reduz o montante de juros total do contrato de forma acelerada, enquanto o sistema **PRICE** ajuda quem possui uma renda inicial mais limitada por manter as parcelas iniciais menores.
              </div>
            </div>
          </div>
        </div>

        {/* Amortization schedule Table preview */}
        {schedule.length > 0 && (
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-700" />
                <h4 className="font-sans font-bold text-slate-900 text-sm">Cronograma Amortizado de Exemplo</h4>
              </div>
              <span className="text-[10px] text-slate-500 font-semibold uppercase bg-slate-100 px-2 py-0.5 rounded-md">
                Apenas amostras anuais e primeiro ano
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                    <th className="py-3 px-4">Mês</th>
                    <th className="py-3 px-4">Prestação</th>
                    <th className="py-3 px-4">Juros (Mensal)</th>
                    <th className="py-3 px-4">Amortização</th>
                    <th className="py-3 px-4 text-right">Saldo Devedor</th>
                  </tr>
                </thead>
                <tbody className="text-slate-700 font-medium">
                  {schedule.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`border-b border-slate-50 hover:bg-slate-50/30 transition-colors ${
                        row.period % 12 === 0 ? "bg-slate-50/10 font-semibold text-slate-900" : ""
                      }`}
                    >
                      <td className="py-2.5 px-4">
                        {row.period === termYears * 12 ? (
                          <span className="bg-slate-950 text-white px-1.5 py-0.5 rounded-md text-[10px]">
                            Fim ({row.period})
                          </span>
                        ) : row.period % 12 === 0 ? (
                          `Ano ${row.period / 12} (${row.period}ºm)`
                        ) : (
                          `${row.period}º mês`
                        )}
                      </td>
                      <td className="py-2.5 px-4 font-mono">{formatBRL(row.installment)}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-500">{formatBRL(row.interest)}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-500">{formatBRL(row.amortization)}</td>
                      <td className="py-2.5 px-4 font-mono text-right text-slate-900">{formatBRL(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Typical Banks in Brazil */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-sm">CX</div>
            <h4 className="font-sans font-bold text-slate-950 text-xs">Caixa Econômica Federal</h4>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal">
            Líder em crédito habitacional no país. Oferece as menores taxas de juros (geralmente indexadas à TR ou Poupança), mas com exigência burocrática elevada. Financiamento de até 80% do imóvel na tabela SAC.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-800 flex items-center justify-center font-bold text-sm">IT</div>
            <h4 className="font-sans font-bold text-slate-950 text-xs">Banco Itaú Unibanco</h4>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal">
            Aprovação ágil, processo quase 100% digital e bom relacionamento de conta. Oferece taxas pré-fixadas competitivas. Ideal para quem busca rapidez na liberação de chaves e vistoria simplificada do imóvel.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center font-bold text-sm">BD</div>
            <h4 className="font-sans font-bold text-slate-950 text-xs">Banco Bradesco</h4>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal">
            Financiamento habitacional flexível, com possibilidade de amortização extraordinária via app. Permite compor renda com até 3 pessoas e utilizar FGTS como abatimento de saldo ou entrada de forma integrada.
          </p>
        </div>
      </div>
    </div>
  );
}
