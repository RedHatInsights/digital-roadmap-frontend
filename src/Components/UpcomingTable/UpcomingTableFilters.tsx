import React, { useContext, useEffect, useState } from 'react';
import {
  Badge,
  Dropdown,
  DropdownItem,
  DropdownList,
  Form,
  FormGroup,
  MenuToggle,
  PageContext,
  PageContextProvider,
  Pagination,
  PaginationVariant,
  SearchInput,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarContent,
  ToolbarFilter,
  ToolbarGroup,
  ToolbarItem,
  ToolbarToggleGroup,
  Tooltip,
} from '@patternfly/react-core';
import FilterIcon from '@patternfly/react-icons/dist/esm/icons/filter-icon';
import './upcoming-table.scss';
import { Filter } from '../../types/Filter';
import ExportDataButton, { ExportFormat } from '../ExportDataButton/ExportDataButton';

interface ResponsiveToolbarToggleGroupProps {
  pageContext: React.ContextType<typeof PageContext>;
  children: React.ReactNode;
}

const ResponsiveToolbarToggleGroup: React.FC<ResponsiveToolbarToggleGroupProps> = ({ pageContext, children }) => (
  <PageContextProvider value={pageContext}>
    <ToolbarToggleGroup toggleIcon={<FilterIcon />} breakpoint="xl">
      {children}
    </ToolbarToggleGroup>
  </PageContextProvider>
);

interface UpcomingTableFiltersProps {
  resetFilters: () => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
  handleSetPage: (
    _evt: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    newPage: number,
    _perPage?: number,
    startIdx?: number,
    endIdx?: number
  ) => void;
  handlePerPageSelect: (
    _evt: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    newPerPage: number,
    newPage: number,
    startIdx?: number,
    endIdx?: number
  ) => void;
  page: number;
  perPage: number;
  itemCount: number;
  typeSelections: Set<string>;
  setTypeSelections: (values: Set<string>) => void;
  dateSelection: string;
  setDateSelection: (value: string) => void;
  releaseSelections: string[];
  setReleaseSelections: (values: string[]) => void;
  addedToRoadmapSelection: string;
  setAddedToRoadmapSelection: (value: string) => void;
  releaseOptions: {
    release: string;
  }[];
  dateOptions: {
    date: string;
  }[];
  typeOptions: {
    type: string;
  }[];
  resetTypeFilter: () => void;
  filtersForURL: Filter;
  setFiltersForURL: (filters: Filter) => void;
  selectedViewFilter: string;
  handleViewFilterChange: (filter: string) => void;
  isRelevantFiltersDisabled?: boolean;
  noDataAvailable?: boolean; // Add noDataAvailable prop with optional flag
  onExport: (format: ExportFormat) => void;
  canExport: boolean;
  isExportDisabled?: boolean;
  exportDisabledTooltipContent?: string;
}

export const UpcomingTableFilters: React.FunctionComponent<UpcomingTableFiltersProps> = ({
  itemCount,
  resetFilters,
  searchValue,
  setSearchValue,
  handleSetPage,
  handlePerPageSelect,
  page,
  perPage,
  typeSelections,
  setTypeSelections,
  dateSelection,
  setDateSelection,
  releaseSelections,
  setReleaseSelections,
  addedToRoadmapSelection,
  setAddedToRoadmapSelection,
  releaseOptions,
  dateOptions,
  typeOptions,
  resetTypeFilter,
  filtersForURL,
  setFiltersForURL,
  selectedViewFilter,
  handleViewFilterChange,
  isRelevantFiltersDisabled = false,
  noDataAvailable = false, // Default to false if not provided
  onExport,
  canExport,
  isExportDisabled = false,
  exportDisabledTooltipContent = 'Still loading',
}) => {
  const [isReleaseMenuOpen, setIsReleaseMenuOpen] = useState<boolean>(false);
  const [isDateMenuOpen, setIsDateMenuOpen] = useState<boolean>(false);
  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState<boolean>(false);
  const [isAddedToRoadmapMenuOpen, setIsAddedToRoadmapMenuOpen] = useState<boolean>(false);
  const [activeAttributeMenu, setActiveAttributeMenu] = useState<
    'Name' | 'Type' | 'Release' | 'Release date' | 'Added to roadmap'
  >('Name');
  const [isAttributeMenuOpen, setIsAttributeMenuOpen] = useState(false);
  const pageContext = useContext(PageContext);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 0 : window.innerWidth
  );

  useEffect(() => {
    const updateViewportWidth = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', updateViewportWidth);
    return () => window.removeEventListener('resize', updateViewportWidth);
  }, []);

  useEffect(() => {
    if (isRelevantFiltersDisabled) {
      setIsTypeMenuOpen(false);
      setIsReleaseMenuOpen(false);
      setIsDateMenuOpen(false);
      setIsAddedToRoadmapMenuOpen(false);
      setIsAttributeMenuOpen(false);
    }
  }, [isRelevantFiltersDisabled]);

  const buildPagination = (variant: 'bottom' | 'top' | PaginationVariant, isCompact: boolean) => (
    <Pagination
      isCompact={isCompact}
      itemCount={itemCount}
      page={page}
      perPage={perPage}
      onSetPage={handleSetPage}
      onPerPageSelect={handlePerPageSelect}
      variant={variant}
      titles={{
        paginationAriaLabel: `${variant} pagination`,
      }}
    />
  );

  const toolbarPageContext = {
    ...pageContext,
    width: pageContext.width ?? viewportWidth,
  };

  const handleItemClick = (event: React.MouseEvent<any> | React.KeyboardEvent | MouseEvent) => {
    const id = event.currentTarget.id;
    handleViewFilterChange(id);
  };

  // Helper function to get tooltip content for relevant only view
  const getTooltipContent = () => {
    return 'Add systems to Inventory to view only upcoming features relevant to your organization.';
  };

  const onReleaseToggleClick = (ev: React.MouseEvent) => {
    setIsReleaseMenuOpen(!isReleaseMenuOpen);
  };

  function onReleaseSelect(event: React.MouseEvent | undefined, releaseId: string | number | undefined) {
    if (typeof releaseId === 'undefined') {
      return;
    }

    const releaseStr = releaseId.toString();
    const selections = releaseSelections.includes(releaseStr)
      ? releaseSelections.filter((selection) => selection !== releaseStr)
      : [releaseStr, ...releaseSelections];

    setReleaseSelections(selections);
    const newFilters = { ...filtersForURL };
    newFilters['release'] = selections;
    setFiltersForURL(newFilters);
  }

  const releaseSelect = (
    <Dropdown
      isOpen={isReleaseMenuOpen}
      id="attribute-search-status-menu"
      onSelect={onReleaseSelect}
      selected={releaseSelections}
      onOpenChange={(isOpen: boolean) => setIsReleaseMenuOpen(isOpen)}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          onClick={onReleaseToggleClick}
          isExpanded={isReleaseMenuOpen}
          isDisabled={isRelevantFiltersDisabled}
          {...(releaseSelections.length > 0 && {
            badge: <Badge isRead>{releaseSelections.length}</Badge>,
          })}
          style={
            {
              width: '200px',
            } as React.CSSProperties
          }
        >
          Filter by release
        </MenuToggle>
      )}
      ouiaId="attribute-search-type-menu"
      shouldFocusToggleOnSelect
    >
      <DropdownList>
        {releaseOptions.map((option) => (
          <DropdownItem
            hasCheckbox
            key={option.release}
            isSelected={releaseSelections.includes(option.release)}
            itemId={option.release}
          >
            {option.release}
          </DropdownItem>
        ))}
      </DropdownList>
    </Dropdown>
  );

  const onDateToggleClick = (ev: React.MouseEvent) => {
    setIsDateMenuOpen(!isDateMenuOpen);
  };

  function onDateSelect(event: React.MouseEvent | undefined, itemId: string | number | undefined) {
    if (typeof itemId === 'undefined') {
      return;
    }
    const itemIdAsString = itemId.toString();
    setDateSelection(itemIdAsString);
    setIsDateMenuOpen(!isDateMenuOpen);
    const newFilters = { ...filtersForURL };
    newFilters['date'] = itemIdAsString;
    setFiltersForURL(newFilters);
  }

  const dateSelect = (
    <Dropdown
      isOpen={isDateMenuOpen}
      id="attribute-search-status-menu"
      onSelect={onDateSelect}
      selected={dateSelection}
      onOpenChange={(isOpen: boolean) => setIsDateMenuOpen(isOpen)}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          onClick={onDateToggleClick}
          isExpanded={isDateMenuOpen}
          isDisabled={isRelevantFiltersDisabled}
          style={
            {
              width: '200px',
            } as React.CSSProperties
          }
        >
          Filter by release date
        </MenuToggle>
      )}
      ouiaId="attribute-search-type-menu"
      shouldFocusToggleOnSelect
    >
      <DropdownList>
        {dateOptions.map((option) => (
          <DropdownItem key={option.date} isSelected={dateSelection === option.date} itemId={option.date}>
            {option.date}
          </DropdownItem>
        ))}
      </DropdownList>
    </Dropdown>
  );

  const onAddedToRoadmapToggleClick = (ev: React.MouseEvent) => {
    setIsAddedToRoadmapMenuOpen(!isAddedToRoadmapMenuOpen);
  };

  function onAddedToRoadmapSelect(event: React.MouseEvent | undefined, itemId: string | number | undefined) {
    if (typeof itemId === 'undefined') {
      return;
    }
    const itemIdAsString = itemId.toString();
    setAddedToRoadmapSelection(itemIdAsString);
    setIsAddedToRoadmapMenuOpen(!isAddedToRoadmapMenuOpen);
    const newFilters = { ...filtersForURL };
    newFilters['addedToRoadmap'] = itemIdAsString;
    setFiltersForURL(newFilters);
  }

  const addedToRoadmapFilterOptions = [
    { label: 'Last month to date', value: 'lastMonthToDate' },
    { label: 'Last 90 days', value: 'last90Days' },
    { label: 'Last year', value: 'lastYear' },
    { label: 'More than 1 year ago', value: 'moreThan1YearAgo' },
  ];

  // Get label for added to roadmap filter value
  const getAddedToRoadmapLabel = (value: string): string => {
    const option = addedToRoadmapFilterOptions.find((opt) => opt.value === value);
    return option ? option.label : value;
  };

  const addedToRoadmapSelect = (
    <Dropdown
      isOpen={isAddedToRoadmapMenuOpen}
      id="attribute-search-added-to-roadmap-menu"
      onSelect={onAddedToRoadmapSelect}
      selected={addedToRoadmapSelection}
      onOpenChange={(isOpen: boolean) => setIsAddedToRoadmapMenuOpen(isOpen)}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          onClick={onAddedToRoadmapToggleClick}
          isExpanded={isAddedToRoadmapMenuOpen}
          isDisabled={isRelevantFiltersDisabled}
          style={
            {
              width: '200px',
            } as React.CSSProperties
          }
        >
          Filter by date added
        </MenuToggle>
      )}
      ouiaId="attribute-search-added-to-roadmap-menu"
      shouldFocusToggleOnSelect
    >
      <DropdownList>
        {addedToRoadmapFilterOptions.map((option) => (
          <DropdownItem
            key={option.value}
            isSelected={addedToRoadmapSelection === option.value}
            itemId={option.value}
          >
            {option.label}
          </DropdownItem>
        ))}
      </DropdownList>
    </Dropdown>
  );

  const onTypeMenuToggleClick = (ev: React.MouseEvent) => {
    setIsTypeMenuOpen(!isTypeMenuOpen);
  };

  function onTypeMenuSelect(event: React.MouseEvent | undefined, typeId: string | number | undefined) {
    if (typeof typeId === 'undefined') {
      return;
    }

    const typeStr = typeId.toString();
    const selections = typeSelections.has(typeStr)
      ? new Set([...typeSelections].filter((selection) => selection !== typeStr))
      : new Set([typeStr, ...typeSelections]);

    setTypeSelections(selections);
    const newFilters = { ...filtersForURL };
    newFilters['type'] = selections;
    setFiltersForURL(newFilters);
  }

  const typeMenu = (
    <Dropdown
      isOpen={isTypeMenuOpen}
      onSelect={onTypeMenuSelect}
      selected={typeSelections}
      onOpenChange={(isOpen: boolean) => setIsTypeMenuOpen(isOpen)}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          onClick={onTypeMenuToggleClick}
          isExpanded={isTypeMenuOpen}
          isDisabled={isRelevantFiltersDisabled}
          {...(typeSelections.size > 0 && {
            badge: <Badge isRead>{typeSelections.size}</Badge>,
          })}
          style={
            {
              width: '200px',
            } as React.CSSProperties
          }
        >
          Filter by type
        </MenuToggle>
      )}
      ouiaId="attribute-search-type-menu"
      shouldFocusToggleOnSelect
    >
      <DropdownList>
        {typeOptions.map((option) => (
          <DropdownItem
            hasCheckbox
            key={option.type}
            isSelected={typeSelections.has(option.type)}
            itemId={option.type}
          >
            {option.type}
          </DropdownItem>
        ))}
      </DropdownList>
    </Dropdown>
  );

  const onAttributeToggleClick = (ev: React.MouseEvent) => {
    setIsAttributeMenuOpen(!isAttributeMenuOpen);
  };

  const attributeDropdown = (
    <Dropdown
      isOpen={isAttributeMenuOpen}
      onSelect={(_ev, itemId) => {
        setActiveAttributeMenu(
          itemId?.toString() as 'Name' | 'Type' | 'Release' | 'Release date' | 'Added to roadmap'
        );
        setIsAttributeMenuOpen(!isAttributeMenuOpen);
      }}
      onOpenChange={(isOpen: boolean) => setIsAttributeMenuOpen(isOpen)}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          onClick={onAttributeToggleClick}
          isExpanded={isAttributeMenuOpen}
          isDisabled={isRelevantFiltersDisabled}
          icon={<FilterIcon />}
        >
          {activeAttributeMenu}
        </MenuToggle>
      )}
      ouiaId="attribute-dropdown"
      shouldFocusToggleOnSelect
    >
      <DropdownList>
        <DropdownItem value="Name" key="name">
          Name
        </DropdownItem>
        <DropdownItem value="Type" key="type">
          Type
        </DropdownItem>
        <DropdownItem value="Release" key="release">
          Release
        </DropdownItem>
        <DropdownItem value="Release date" key="date">
          Release date
        </DropdownItem>
        <DropdownItem value="Added to roadmap" key="addedToRoadmap">
          Added to roadmap
        </DropdownItem>
      </DropdownList>
    </Dropdown>
  );

  const resetName = () => {
    setSearchValue('');
    const newFilters = { ...filtersForURL };
    newFilters['name'] = '';
    setFiltersForURL(newFilters);
  };

  const resetRelease = () => {
    setReleaseSelections([]);
    const newFilters = { ...filtersForURL };
    delete newFilters['release'];
    setFiltersForURL(newFilters);
  };

  const resetDate = () => {
    setDateSelection('');
    const newFilters = { ...filtersForURL };
    delete newFilters['date'];
    setFiltersForURL(newFilters);
  };

  const resetAddedToRoadmap = () => {
    setAddedToRoadmapSelection('');
    const newFilters = { ...filtersForURL };
    delete newFilters['addedToRoadmap'];
    setFiltersForURL(newFilters);
  };

  // Set up name search input
  const searchInput = (
    <SearchInput
      placeholder="Filter by name"
      value={searchValue}
      isDisabled={isRelevantFiltersDisabled}
      onChange={(_event, value) => {
        setSearchValue(value);
        const newFilters = { ...filtersForURL };
        newFilters['name'] = value;
        setFiltersForURL(newFilters);
      }}
      onClear={resetName}
    />
  );

  return (
    <Toolbar id="attribute-search-filter-toolbar" clearAllFilters={resetFilters}>
      <ToolbarContent>
        <ResponsiveToolbarToggleGroup pageContext={toolbarPageContext}>
          <ToolbarGroup variant="filter-group">
            <ToolbarItem>{attributeDropdown}</ToolbarItem>
            <ToolbarFilter
              labels={searchValue !== '' ? [searchValue] : ([] as string[])}
              deleteLabel={resetName}
              deleteLabelGroup={resetName}
              categoryName="Name"
              showToolbarItem={activeAttributeMenu === 'Name'}
            >
              {searchInput}
            </ToolbarFilter>
            <ToolbarFilter
              labels={[...typeSelections]}
              deleteLabel={(category, chip) => onTypeMenuSelect(undefined, chip as string)}
              deleteLabelGroup={() => {
                const newFilters = { ...filtersForURL };
                delete newFilters['type'];
                setFiltersForURL(newFilters);
                resetTypeFilter();
              }}
              categoryName="Type"
              showToolbarItem={activeAttributeMenu === 'Type'}
            >
              {typeMenu}
            </ToolbarFilter>
            <ToolbarFilter
              labels={releaseSelections}
              deleteLabel={(category, chip) => onReleaseSelect(undefined, chip as string)}
              deleteLabelGroup={resetRelease}
              categoryName="Release"
              showToolbarItem={activeAttributeMenu === 'Release'}
            >
              {releaseSelect}
            </ToolbarFilter>
            <ToolbarFilter
              labels={dateSelection !== '' ? [dateSelection] : ([] as string[])}
              deleteLabel={resetDate}
              deleteLabelGroup={resetDate}
              categoryName="Release date"
              showToolbarItem={activeAttributeMenu === 'Release date'}
            >
              {dateSelect}
            </ToolbarFilter>
            <ToolbarFilter
              labels={
                addedToRoadmapSelection !== ''
                  ? [getAddedToRoadmapLabel(addedToRoadmapSelection)]
                  : ([] as string[])
              }
              deleteLabel={resetAddedToRoadmap}
              deleteLabelGroup={resetAddedToRoadmap}
              categoryName="Added to roadmap"
              showToolbarItem={activeAttributeMenu === 'Added to roadmap'}
            >
              {addedToRoadmapSelect}
            </ToolbarFilter>
            <ToolbarItem>
              <Form>
                <FormGroup className="drf-upcoming__filter-formgroup" label="View" fieldId="view-filter">
                  <ToggleGroup aria-label="Whether only relevant or all items are displayed">
                    <Tooltip
                      content={noDataAvailable ? getTooltipContent() : undefined}
                      trigger={noDataAvailable ? 'mouseenter' : 'manual'}
                    >
                      <ToggleGroupItem
                        text="Relevant only"
                        buttonId="relevant"
                        isSelected={selectedViewFilter === 'relevant'}
                        isDisabled={noDataAvailable}
                        onChange={handleItemClick}
                      />
                    </Tooltip>
                    <Tooltip content="" trigger="manual">
                      <ToggleGroupItem
                        text="All"
                        buttonId="all"
                        isSelected={selectedViewFilter === 'all'}
                        onChange={handleItemClick}
                      />
                    </Tooltip>
                  </ToggleGroup>
                </FormGroup>
              </Form>
            </ToolbarItem>
            <ToolbarItem>
              <ExportDataButton
                className="drf-upcoming__filter-download"
                onExport={onExport}
                isDisabled={!canExport || isExportDisabled}
                disabledTooltipContent={isExportDisabled ? exportDisabledTooltipContent : 'No data to export'}
              />
            </ToolbarItem>
          </ToolbarGroup>
        </ResponsiveToolbarToggleGroup>
        <ToolbarItem variant="pagination">{buildPagination('top', true)}</ToolbarItem>
      </ToolbarContent>
    </Toolbar>
  );
};

export default UpcomingTableFilters;
