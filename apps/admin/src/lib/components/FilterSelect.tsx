import { useState, useEffect, useCallback } from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/lib/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/lib/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/lib/components/ui/popover";
import { authorService, topicService } from "@/lib";
import { useTranslation } from "react-i18next";

interface FilterOption {
  id: number;
  name: string;
}

interface FilterSelectProps {
  endpoint: string;
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder: string;
  disabled?: boolean;
  className?: string;
  authorId?: number | null;
}

const FilterSelect = ({
  endpoint,
  value,
  onChange,
  placeholder,
  disabled = false,
  className,
  authorId,
}: FilterSelectProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<FilterOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState<FilterOption | null>(null);
  const [hasFetchedInitial, setHasFetchedInitial] = useState(false);

  const fetchOptions = useCallback(async (search: string = "") => {
    setIsLoading(true);
    try {
      if (endpoint.includes("author")) {
        const response = await authorService.getAll({
          page: 1,
          limit: 15,
          search: search || undefined,
        });
        return response.items.map((item) => ({
          id: item.id,
          name: item.name,
        }));
      } else if (endpoint.includes("topic")) {
        const response = await topicService.getAll({
          page: 1,
          limit: 15,
          search: search || undefined,
          author_id: authorId || undefined,
        });
        return response.items.map((item) => ({
          id: item.topic.id,
          name: item.topic.title,
        }));
      }
      return [];
    } catch (error) {
      console.error("Error fetching options:", error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, authorId]);

  // Fetch initial option name if value is set but no selectedOption
  useEffect(() => {
    const fetchInitialOption = async () => {
      if (value && !selectedOption && !hasFetchedInitial) {
        setHasFetchedInitial(true);
        const fetchedOptions = await fetchOptions("");
        const found = fetchedOptions.find((o) => o.id === value);
        if (found) {
          setSelectedOption(found);
        }
        setOptions(fetchedOptions);
      }
    };
    fetchInitialOption();
  }, [value, selectedOption, hasFetchedInitial, fetchOptions]);

  // Fetch options when opening dropdown
  useEffect(() => {
    const fetchData = async () => {
      if (open && !hasFetchedInitial) {
        const fetchedOptions = await fetchOptions(searchQuery);
        setOptions(fetchedOptions);
        setHasFetchedInitial(true);
      } else if (open && searchQuery === "" && options.length === 0) {
        const fetchedOptions = await fetchOptions("");
        setOptions(fetchedOptions);
      }
    };
    fetchData();
  }, [open]);

  // Debounced search
  useEffect(() => {
    if (!open) return;
    
    const debounce = setTimeout(async () => {
      const fetchedOptions = await fetchOptions(searchQuery);
      setOptions(fetchedOptions);
    }, 300);

    return () => clearTimeout(debounce);
  }, [searchQuery]);

  // Update selected option when value or options change
  useEffect(() => {
    if (value && options.length > 0) {
      const found = options.find((o) => o.id === value);
      if (found && (!selectedOption || selectedOption.id !== found.id)) {
        setSelectedOption(found);
      }
    } else if (!value) {
      setSelectedOption(null);
    }
  }, [value, options]);

  const handleSelect = (optionId: number) => {
    const selected = options.find((o) => o.id === optionId);
    if (selected) {
      setSelectedOption(selected);
      onChange(optionId);
    }
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedOption(null);
    onChange(null);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn("justify-between", className)}
        >
          <span className="truncate">
            {selectedOption ? selectedOption.name : placeholder}
          </span>
          <div className="flex items-center gap-1 ml-2">
            {selectedOption && !disabled && (
              <div
                className="cursor-pointer p-0.5 group/x"
                onClick={handleClear}
              >
                <X className="h-4 w-4 shrink-0 opacity-50 group-hover/x:opacity-75" />
              </div>
            )}
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('common.search')}
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList>
            {isLoading ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {t('common.loading')}
              </div>
            ) : options.length === 0 ? (
              <CommandEmpty>{t('common.noResults')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.id}
                    value={option.id.toString()}
                    onSelect={() => handleSelect(option.id)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === option.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {option.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default FilterSelect;
