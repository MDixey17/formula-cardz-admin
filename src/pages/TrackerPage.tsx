import { useState, useEffect, useMemo } from 'react';
import Layout from '../components/Layout';
import ToggleButton from '../components/ToggleButton';
import Toast, { ToastType } from '../components/Toast';
import api from '../api/axios';
import { OneOfOneCard, UpdateOneOfOneRequest } from '../types/oneOfOne';
import { calculateBreakdown } from '../utils/breakdown';
import { useTheme } from '../auth/ThemeContext';

type ViewMode = 'list' | 'breakdown';

export default function TrackerPage() {
  const { theme } = useTheme();
  const [sets, setSets] = useState<string[]>([]);
  const [selectedSet, setSelectedSet] = useState<string>('');
  const [cards, setCards] = useState<OneOfOneCard[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    fetchSets();
  }, []);

  useEffect(() => {
    if (selectedSet) {
      fetchCards();
    }
  }, [selectedSet]);

  const fetchSets = async () => {
    try {
      const response = await api.get<unknown>('/dropdown/sets');
      const data = response.data;
      let setNames: string[] = [];

      if (Array.isArray(data)) {
        setNames = data.map((item) => {
          if (typeof item === 'string') {
            return item;
          } else if (typeof item === 'object' && item !== null && 'value' in item) {
            return (item as { value: string }).value;
          }
          return '';
        }).filter(Boolean);
      }

      setSets(setNames);
    } catch (error) {
      setToast({ message: 'Failed to load sets', type: 'error' });
    }
  };

  const fetchCards = async () => {
    setLoading(true);
    try {
      const response = await api.get<OneOfOneCard[]>('/oneofones', {
        params: { setName: selectedSet },
      });
      setCards(response.data);
    } catch (error) {
      setToast({ message: 'Failed to load cards', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const filteredCards = useMemo(() => {
    if (!searchQuery) return cards;
    const query = searchQuery.toLowerCase();
    return cards.filter((card) => card.driverName.toLowerCase().includes(query));
  }, [cards, searchQuery]);

  const breakdownData = useMemo(() => {
    return calculateBreakdown(filteredCards);
  }, [filteredCards]);

  const handleToggle = async (cardId: string, parallelName: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const cardIndex = cards.findIndex((c) => c.id === cardId);
    if (cardIndex === -1) return;

    const card = cards[cardIndex];
    const parallelIndex = card.parallels.findIndex((p) => p.name === parallelName);
    if (parallelIndex === -1) return;

    const updatedCards = [...cards];
    updatedCards[cardIndex] = {
      ...card,
      parallels: card.parallels.map((p, idx) =>
        idx === parallelIndex ? { ...p, isOneOfOneFound: newStatus } : p
      ),
    };
    setCards(updatedCards);

    try {
      const requestData: UpdateOneOfOneRequest = { cardId, parallelName, newStatus };
      await api.put('/oneofones', requestData);
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number } };
        if (axiosError.response?.status === 404) {
          setCards(cards);
          setToast({ message: 'Card not found', type: 'error' });
          return;
        }
      }

      setCards(cards);
      setToast({ message: 'Failed to update status', type: 'error' });
    }
  };

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="space-y-6">
        <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set" className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                Select Set
              </label>
              <select
                id="set"
                value={selectedSet}
                onChange={(e) => setSelectedSet(e.target.value)}
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              >
                <option value="">-- Select a set --</option>
                {sets.map((set) => (
                  <option key={set} value={set}>
                    {set}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="search" className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                Search by Driver
              </label>
              <input
                id="search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g., Lewis Hamilton"
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`}
              />
            </div>
          </div>
        </div>

        {selectedSet && (
          <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow`}>
            <div className="flex space-x-2 mb-4">
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded font-medium ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                List View
              </button>
              <button
                onClick={() => setViewMode('breakdown')}
                className={`px-4 py-2 rounded font-medium ${
                  viewMode === 'breakdown'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Breakdown View
              </button>
            </div>

            {loading ? (
              <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Loading cards...</div>
            ) : viewMode === 'list' ? (
              <ListView cards={filteredCards} onToggle={handleToggle} theme={theme} />
            ) : (
              <BreakdownView data={breakdownData} theme={theme} />
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

function ListView({
  cards,
  onToggle,
  theme,
}: {
  cards: OneOfOneCard[];
  onToggle: (cardId: string, parallelName: string, currentStatus: boolean) => void;
  theme: 'light' | 'dark';
}) {
  if (cards.length === 0) {
    return <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No cards found</div>;
  }

  return (
    <div className="space-y-4">
      {cards.map((card) => (
        <div key={card.id} className={`border rounded p-4 ${theme === 'dark' ? 'border-gray-700 bg-gray-700' : 'border-gray-200'}`}>
          <div className="mb-3">
            <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {card.driverName} {card.rookieCard && <span className="text-sm text-blue-600">(RC)</span>}
            </h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {card.constructorName} • Card #{card.cardNumber}
            </p>
          </div>
          <div className="space-y-2">
            {card.parallels
              .filter((p) => p.isOneOfOne)
              .map((parallel) => (
                <div key={parallel.name} className="flex items-center justify-between">
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{parallel.name}</span>
                  <ToggleButton
                    isFound={parallel.isOneOfOneFound}
                    onClick={() => onToggle(card.id, parallel.name, parallel.isOneOfOneFound)}
                  />
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function BreakdownView({ data, theme }: { data: ReturnType<typeof calculateBreakdown>; theme: 'light' | 'dark' }) {
  if (data.length === 0) {
    return <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No data available</div>;
  }

  return (
    <div className="space-y-6">
      {data.map((driver) => (
        <div key={driver.driverName} className={`border rounded p-4 ${theme === 'dark' ? 'border-gray-700 bg-gray-700' : 'border-gray-200'}`}>
          <h3 className={`text-lg font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{driver.driverName}</h3>
          <div className="space-y-1">
            {driver.parallels.map((parallel) => (
              <div key={parallel.parallelName} className="flex justify-between text-sm">
                <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>{parallel.parallelName}:</span>
                <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {parallel.foundCount} / {parallel.totalCount}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
