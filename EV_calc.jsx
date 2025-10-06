import React, { useState, useEffect } from 'react';

const americanToImplied = (odds) => {
    if (odds > 0) {
        return 100 / (odds + 100);
    }
    return Math.abs(odds) / (Math.abs(odds) + 100);
};

export default function App() {
    const [legs, setLegs] = useState([
        { id: 1, over: '-140', under: '+105', selection: 'over' },
        { id: 2, over: '+100', under: '-135', selection: 'under' },
        { id: 3, over: '-155', under: '+107', selection: 'over' },
    ]);
    const [payout, setPayout] = useState('6');
    const [stake, setStake] = useState('10');
    const [parlayResult, setParlayResult] = useState(null);
    
    useEffect(() => {
        const parsedStake = parseFloat(stake);
        const parsedPayout = parseFloat(payout);

        if (isNaN(parsedStake) || parsedStake <= 0 || isNaN(parsedPayout) || parsedPayout <= 0) {
            setParlayResult(null);
            return;
        }

        const calculatedLegs = legs.map(leg => {
            const overOdds = parseInt(leg.over);
            const underOdds = parseInt(leg.under);

            if (isNaN(overOdds) || isNaN(underOdds)) {
                return { ...leg, trueProb: null, isValid: false };
            }

            const impliedOver = americanToImplied(overOdds);
            const impliedUnder = americanToImplied(underOdds);
            const totalImplied = impliedOver + impliedUnder;
            
            if (totalImplied <= 0) {
                 return { ...leg, trueProb: null, isValid: false };
            }

            const trueProbOver = impliedOver / totalImplied;
            const trueProbUnder = impliedUnder / totalImplied;
            
            const selectedProb = leg.selection === 'over' ? trueProbOver : trueProbUnder;

            return { ...leg, trueProb: selectedProb, isValid: true };
        });

        const allLegsValid = calculatedLegs.every(leg => leg.isValid);

        if (!allLegsValid || calculatedLegs.length === 0) {
            setParlayResult(null);
            return;
        }

        const parlayWinProbability = calculatedLegs.reduce((acc, leg) => acc * leg.trueProb, 1);
        const parlayLossProbability = 1 - parlayWinProbability;
        
        const potentialProfit = (parsedStake * parsedPayout) - parsedStake;
        const evAmount = (parlayWinProbability * potentialProfit) - (parlayLossProbability * parsedStake);
        const evPercentage = (evAmount / parsedStake) * 100;
        
        setParlayResult({
            calculatedLegs,
            parlayWinProbability,
            evAmount,
            evPercentage
        });

    }, [legs, payout, stake]);

    const handleLegChange = (id, field, value) => {
        setLegs(legs.map(leg => leg.id === id ? { ...leg, [field]: value } : leg));
    };

    const addLeg = () => {
        setLegs([...legs, { id: Date.now(), over: '', under: '', selection: 'over' }]);
    };

    const removeLeg = (id) => {
        if (legs.length > 1) {
            setLegs(legs.filter(leg => leg.id !== id));
        }
    };

    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-2xl mx-auto">
                
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold text-cyan-400">Fantasy Prop EV Calculator</h1>
                    <p className="text-gray-400 mt-2">For PrizePicks, Underdog, Dabble, etc.</p>
                </header>

                <main className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-6">
                    {/* --- Global Inputs --- */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Payout Multiplier</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="e.g., 6"
                                    value={payout}
                                    onChange={(e) => setPayout(e.target.value)}
                                    className="w-full bg-gray-700 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 pl-4"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">x</span>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Stake</label>
                             <div className="relative">
                                <input
                                    type="number"
                                    placeholder="e.g., 10"
                                    value={stake}
                                    onChange={(e) => setStake(e.target.value)}
                                    className="w-full bg-gray-700 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 pl-8"
                                />
                                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                            </div>
                        </div>
                    </div>

                    {/* --- Legs --- */}
                    <div className="space-y-4">
                         <h3 className="text-lg font-semibold text-cyan-300 border-b border-gray-700 pb-2">Parlay Legs</h3>
                        {legs.map((leg, index) => (
                            <div key={leg.id} className="bg-gray-700/50 p-4 rounded-lg flex flex-col sm:flex-row items-center gap-3">
                                <span className="font-bold text-gray-400 text-lg">#{index + 1}</span>
                                <div className="flex-1 grid grid-cols-2 gap-2 w-full">
                                    <input
                                        type="text"
                                        placeholder="Over Odds"
                                        value={leg.over}
                                        onChange={(e) => handleLegChange(leg.id, 'over', e.target.value)}
                                        className="w-full bg-gray-700 text-white p-2 text-center rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Under Odds"
                                        value={leg.under}
                                        onChange={(e) => handleLegChange(leg.id, 'under', e.target.value)}
                                        className="w-full bg-gray-700 text-white p-2 text-center rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                    />
                                </div>
                                <div className="flex items-center gap-2 bg-gray-800 rounded-full p-1">
                                    <button onClick={() => handleLegChange(leg.id, 'selection', 'over')} className={`px-4 py-1 text-sm rounded-full transition-colors ${leg.selection === 'over' ? 'bg-cyan-500 text-white' : 'hover:bg-gray-600'}`}>Over</button>
                                    <button onClick={() => handleLegChange(leg.id, 'selection', 'under')} className={`px-4 py-1 text-sm rounded-full transition-colors ${leg.selection === 'under' ? 'bg-cyan-500 text-white' : 'hover:bg-gray-600'}`}>Under</button>
                                </div>
                                 <button 
                                    onClick={() => removeLeg(leg.id)}
                                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                                    disabled={legs.length <= 1}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/><path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                    <button onClick={addLeg} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-semibold p-2 rounded-md transition-colors">
                        Add Leg
                    </button>
                </main>

                {/* --- Results --- */}
                {parlayResult && (
                    <div className="bg-gray-800 p-6 rounded-lg shadow-lg mt-8">
                        <h2 className="text-2xl font-semibold mb-4 border-b border-gray-700 pb-2 text-cyan-300">Results</h2>
                        <div className="text-center">
                             <h3 className="text-lg font-semibold text-gray-300">Parlay True Win Probability</h3>
                             <p className="text-3xl font-bold text-yellow-400 mb-6">{(parlayResult.parlayWinProbability * 100).toFixed(2)}%</p>
                            
                            <h3 className="text-lg font-semibold text-gray-300">Expected Value (EV)</h3>
                            <div className={`p-4 rounded-md mt-2 text-4xl font-bold ${parlayResult.evAmount >= 0 ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                                {parlayResult.evAmount >= 0 ? '+' : ''}${parlayResult.evAmount.toFixed(2)}
                                <span className="block text-xl font-normal mt-1">({parlayResult.evPercentage.toFixed(2)}%)</span>
                            </div>
                             <p className="text-xs text-gray-500 mt-2">
                                  This is the average amount you'd expect to win or lose per bet if you placed it many times.
                            </p>
                        </div>
                    </div>
                )}

                 <footer className="text-center text-gray-500 text-sm mt-8">
                    <p>Use sportsbook odds for true probability. For educational purposes only. Always gamble responsibly.</p>
                </footer>
            </div>
        </div>
    );
}

