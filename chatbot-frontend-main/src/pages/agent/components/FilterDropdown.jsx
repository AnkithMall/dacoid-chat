import { useState, useRef, useEffect } from "react";
import { Plus, X, Calendar, CheckCircle, User } from "lucide-react";
import axios from "@/api/axios";
import { useAuth } from "../../../components/AuthProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const FilterDropdown = ({ account = "", setApiParams }) => {
  const [filters, setFilters] = useState({});
  const [dropdownFilter, setDropdownFilter] = useState(null);
  const dropdownRef = useRef(null);
  const [allBots, setAllBots] = useState([]);
  const [allBotsName, setAllBotsName] = useState([]);
  const session = useAuth();

  const DATE_FILTER_MAP = {
    Today: "today",
    Yesterday: "yesterday",
    "Last 7 days": "last_7_days",
    "Last 30 days": "last_30_days",
    "Last month": "last_month",
  };

  const fetchAllBots = async () => {
    if (!account) return;

    try {
      // /ai-services/openai/assistants?${account} /bot/${account}
      console.log("This is the account from Filter",account);
      
      const response = await axios.get(`/bot/${account}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });

      const bots = response.data.map((bot) => ({
        name: bot.name,
        asst_id: bot.asst_id,
      }));

      if (JSON.stringify(bots) !== JSON.stringify(allBots)) {
        setAllBots(bots);
        setAllBotsName(bots.map((bot) => bot.name));
      }
    } catch (error) {
      console.error("Error fetching bots:", error);
    }
  };

  useEffect(() => {
    if (account) fetchAllBots();
  }, [account]);

  const FILTER_OPTIONS = {
    date: {
      icon: Calendar,
      options: Object.keys(DATE_FILTER_MAP),
      name: "Date",
    },
    status: {
      icon: CheckCircle,
      options: ["Created", "Ongoing", "Closed", "Timeout",],
      // options: ["Created", "Ongoing", "Closed", "Timeout", "Tab_Closed"],
      name: "Status",
    },
    bot: {
      icon: User,
      options: allBotsName,
      name: "Bot",
    },
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownFilter(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addFilter = (filterKey) => {
    if (!filters[filterKey]) {
      const defaultValue = FILTER_OPTIONS[filterKey].options[0];

      setFilters((prevFilters) => ({
        ...prevFilters,
        [filterKey]: defaultValue,
      }));

      if (filterKey === "bot") {
        const selectedBot = allBots.find((bot) => bot.name === defaultValue);
        if (selectedBot) {
          setApiParams((prevParams) => ({
            ...prevParams,
            asst_id: selectedBot.asst_id,
          }));
        }
      } else if (filterKey === "date") {
        setApiParams((prevParams) => ({
          ...prevParams,
          dateRange: DATE_FILTER_MAP[defaultValue],
        }));
      } else if (filterKey === "status") {
        setApiParams((prevParams) => ({
          ...prevParams,
          status: defaultValue.toLowerCase(),
        }));
      }
    }
    setDropdownFilter(null);
  };

  const removeFilter = (filterKey) => {
    setFilters((prevFilters) => {
      const updatedFilters = { ...prevFilters };
      delete updatedFilters[filterKey];
      return updatedFilters;
    });

    setApiParams((prevParams) => {
      const updatedParams = { ...prevParams };
      if (filterKey === "bot") delete updatedParams.asst_id;
      if (filterKey === "date") delete updatedParams.dateRange;
      if (filterKey === "status") delete updatedParams.status; // ✅ Remove status filter
      return updatedParams;
    });

    if (dropdownFilter === filterKey) setDropdownFilter(null);
  };

  const updateFilterValue = (filterKey, selectedValue) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [filterKey]: selectedValue,
    }));

    if (filterKey === "bot") {
      const selectedBot = allBots.find((bot) => bot.name === selectedValue);
      if (selectedBot) {
        setApiParams((prevParams) => ({
          ...prevParams,
          asst_id: selectedBot.asst_id,
        }));
      }
    } else if (filterKey === "date") {
      setApiParams((prevParams) => ({
        ...prevParams,
        dateRange: DATE_FILTER_MAP[selectedValue],
      }));
    } else if (filterKey === "status") {
      // ✅ Add status handling
      setApiParams((prevParams) => ({
        ...prevParams,
        status: selectedValue.toLowerCase(), // Convert to lowercase for consistency
      }));
    }

    setDropdownFilter(null);
  };

  return (
    <div className="px-2 py-1 relative">
      <div className="flex flex-wrap items-center gap-2">
        {/* Add Filter Button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" /> Add Filter
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="start" sideOffset={4}>
            <DropdownMenuLabel>Select a filter</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {Object.entries(FILTER_OPTIONS).map(([key, filter]) => (
              <DropdownMenuItem
                key={key}
                onSelect={() => addFilter(key)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <filter.icon size={18} />
                {filter.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Render Selected Filters */}
        {Object.entries(filters).map(([filterKey, selectedValue]) => {
          const filter = FILTER_OPTIONS[filterKey];
          return (
            <div key={filterKey} className="relative">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-10 flex items-center justify-start gap-2  pr-8"
                  >
                    <filter.icon size={14} />
                    {selectedValue}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-56"
                  align="start"
                  sideOffset={4}
                >
                  {filter.options.map((option) => (
                    <DropdownMenuItem
                      key={option}
                      onSelect={() => updateFilterValue(filterKey, option)}
                      className="cursor-pointer"
                    >
                      {option}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <button
                onClick={() => removeFilter(filterKey)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FilterDropdown;
