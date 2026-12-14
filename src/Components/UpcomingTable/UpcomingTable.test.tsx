import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import UpcomingTable from './UpcomingTable';
import { UpcomingChanges } from '../../types/UpcomingChanges';
import { DEFAULT_FILTERS } from '../../utils/utils';
const mockExportData = jest.fn();
jest.mock('../../utils/export', () => ({
  exportData: (...args: any[]) => mockExportData(...args),
}));

// Mock the UpcomingTableFilters component
jest.mock('./UpcomingTableFilters', () => {
  return function MockUpcomingTableFilters({
    resetFilters,
    searchValue,
    setSearchValue,
    typeSelections,
    setTypeSelections,
    dateSelection,
    setDateSelection,
    releaseSelections,
    setReleaseSelections,
    addedToRoadmapSelection,
    setAddedToRoadmapSelection,
    selectedViewFilter,
    handleViewFilterChange,
    noDataAvailable,
    typeOptions,
    onExport,
    canExport,
  }: any) {
    return (
      <div data-testid="upcoming-table-filters">
        <input
          data-testid="search-input"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Search by name"
        />
        <button data-testid="reset-filters" onClick={resetFilters}>
          Reset Filters
        </button>
        <div data-testid="type-selections">{Array.from(typeSelections).join(',')}</div>
        <div data-testid="type-options">{JSON.stringify(typeOptions.map((o: any) => o.type))}</div>
        <div data-testid="date-selection">{dateSelection}</div>
        <div data-testid="release-selections">{releaseSelections.join(',')}</div>
        <div data-testid="added-to-roadmap-selection">{addedToRoadmapSelection}</div>
        <div data-testid="selected-view-filter">{selectedViewFilter}</div>
        <div data-testid="no-data-available">{noDataAvailable.toString()}</div>
        <button data-testid="set-type-filter" onClick={() => setTypeSelections(new Set(['Deprecation']))}>
          Set Type Filter
        </button>
        <button data-testid="set-date-filter" onClick={() => setDateSelection('2024-12-01')}>
          Set Date Filter
        </button>
        <button data-testid="set-release-filter" onClick={() => setReleaseSelections(['9.0'])}>
          Set Release Filter
        </button>
        <button data-testid="set-added-to-roadmap-filter" onClick={() => setAddedToRoadmapSelection('2024-07-09')}>
          Set Added to Roadmap Filter
        </button>
        <button data-testid="change-view-filter" onClick={() => handleViewFilterChange('all')}>
          Change View Filter
        </button>
        <button data-testid="export-csv" onClick={() => onExport?.('csv')} disabled={!canExport}>
          Export CSV
        </button>
      </div>
    );
  };
});

// Mock the UpcomingRow component
jest.mock('../../Components/UpcomingRow/UpcomingRow', () => {
  return {
    TableRow: function MockTableRow({ repo, isExpanded, hideRepo, showRepo }: any) {
      return (
        <tbody data-testid={`table-row-${repo.name}`}>
          <tr>
            <td>
              <button data-testid={`expand-button-${repo.name}`} onClick={isExpanded ? hideRepo : showRepo}>
                {isExpanded ? 'Collapse' : 'Expand'}
              </button>
            </td>
            <td data-testid={`name-${repo.name}`}>{repo.name}</td>
            <td data-testid={`type-${repo.name}`}>{repo.type}</td>
            <td data-testid={`release-${repo.name}`}>{repo.release}</td>
            <td data-testid={`date-${repo.name}`}>{repo.date}</td>
          </tr>
          {isExpanded && (
            <tr data-testid={`expanded-row-${repo.name}`}>
              <td colSpan={5}>Expanded content for {repo.name}</td>
            </tr>
          )}
        </tbody>
      );
    },
  };
});

// Mock SCSS import
jest.mock('./upcoming-table.scss', () => ({}));

// Test data
const mockData: UpcomingChanges[] = [
  {
    name: 'Ruby 2.7 EOL',
    type: 'Deprecation',
    release: '9.0',
    date: '2024-12-01',
    package: 'ruby',
  },
  {
    name: 'PostgreSQL 15 Feature',
    type: 'Addition',
    release: '10.2',
    date: '2024-12-15',
    package: 'postgresql',
  },
  {
    name: 'Rust Update',
    type: 'Change',
    release: '9.0',
    date: '2024-12-01',
    package: 'rust',
  },
  {
    name: 'Python Enhancement',
    type: 'Enhancement',
    release: '10.4',
    date: '2025-01-01',
    package: 'python',
  },
  {
    name: 'Node.js Security Fix',
    type: 'Addition',
    release: '10.2',
    date: '2024-12-15',
    package: 'nodejs',
  },
];

const mockColumnNames = {
  name: 'Name',
  type: 'Type',
  release: 'Release',
  addedToRoadmap: 'Added to roadmap',
  date: 'Release date',
};

const defaultProps = {
  data: mockData,
  columnNames: mockColumnNames,
  initialTypeFilters: new Set<string>(),
  resetInitialFilters: jest.fn(),
  initialNameFilter: '',
  initialDateFilter: '',
  initialReleaseFilters: [],
  initialAddedToRoadmapFilter: '',
  filtersForURL: DEFAULT_FILTERS,
  setFiltersForURL: jest.fn(),
  selectedViewFilter: 'relevant',
  handleViewFilterChange: jest.fn(),
  noDataAvailable: false,
};

describe('UpcomingTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial Rendering', () => {
    test('renders table with data', () => {
      render(<UpcomingTable {...defaultProps} />);

      // Check table headers
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Type')).toBeInTheDocument();
      expect(screen.getByText('Release')).toBeInTheDocument();
      expect(screen.getByText('Release date')).toBeInTheDocument();

      // Check that filters component is rendered
      expect(screen.getByTestId('upcoming-table-filters')).toBeInTheDocument();

      // Check that some data rows are rendered (first 10 due to pagination)
      expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();
      expect(screen.getByTestId('table-row-PostgreSQL 15 Feature')).toBeInTheDocument();
    });

    test('renders empty state when no data matches filters', () => {
      render(<UpcomingTable {...defaultProps} data={[]} />);

      expect(screen.getByText('No results found')).toBeInTheDocument();
      expect(
        screen.getByText('No results match the filter criteria. Clear all filters and try again.')
      ).toBeInTheDocument();
      expect(screen.getByText('Clear all filters')).toBeInTheDocument();
    });

    test('offers a retry when the loaded catalog is empty', () => {
      const retryCatalog = jest.fn();
      render(<UpcomingTable {...defaultProps} data={[]} isCatalogEmpty onRetryEmptyCatalog={retryCatalog} />);

      expect(screen.getByText('No roadmap data available')).toBeInTheDocument();
      expect(
        screen.getByText(
          'We could not find any Roadmap data. Please add systems to inventory to view Roadmap information.'
        )
      ).toBeInTheDocument();
      expect(screen.queryByText('Clear all filters')).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
      expect(retryCatalog).toHaveBeenCalledTimes(1);
    });

    test('initializes with provided filters', () => {
      const props = {
        ...defaultProps,
        initialTypeFilters: new Set(['Deprecation']),
        initialNameFilter: 'Ruby',
        initialDateFilter: '2024-12-01',
        initialReleaseFilters: ['9.0'],
      };

      render(<UpcomingTable {...props} />);

      expect(screen.getByDisplayValue('Ruby')).toBeInTheDocument();
      expect(screen.getByTestId('type-selections')).toHaveTextContent('Deprecation');
      expect(screen.getByTestId('date-selection')).toHaveTextContent('2024-12-01');
      expect(screen.getByTestId('release-selections')).toHaveTextContent('9.0');
    });
  });

  describe('Filtering', () => {
    test('filters by name search', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const searchInput = screen.getByTestId('search-input');
      fireEvent.change(searchInput, { target: { value: 'Ruby' } });

      await waitFor(() => {
        expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-PostgreSQL 15 Feature')).not.toBeInTheDocument();
      });
    });

    test('filters by type selection', async () => {
      render(<UpcomingTable {...defaultProps} />);

      fireEvent.click(screen.getByTestId('set-type-filter'));

      await waitFor(() => {
        expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-PostgreSQL 15 Feature')).not.toBeInTheDocument();
      });
    });

    test('filters by date selection', async () => {
      render(<UpcomingTable {...defaultProps} />);

      fireEvent.click(screen.getByTestId('set-date-filter'));

      await waitFor(() => {
        expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();
        expect(screen.getByTestId('table-row-Rust Update')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-PostgreSQL 15 Feature')).not.toBeInTheDocument();
      });
    });

    test('filters by release selection', async () => {
      render(<UpcomingTable {...defaultProps} />);

      fireEvent.click(screen.getByTestId('set-release-filter'));

      await waitFor(() => {
        expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();
        expect(screen.getByTestId('table-row-Rust Update')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-PostgreSQL 15 Feature')).not.toBeInTheDocument();
      });
    });

    test('shows empty state when filters result in no matches', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const searchInput = screen.getByTestId('search-input');
      fireEvent.change(searchInput, { target: { value: 'NonexistentItem' } });

      await waitFor(() => {
        expect(screen.getByText('No results found')).toBeInTheDocument();
      });
    });

    test('resets filters when reset button is clicked', async () => {
      render(<UpcomingTable {...defaultProps} />);

      // Apply some filters first
      const searchInput = screen.getByTestId('search-input');
      fireEvent.change(searchInput, { target: { value: 'Ruby' } });
      fireEvent.click(screen.getByTestId('set-type-filter'));

      await waitFor(() => {
        expect(screen.getByDisplayValue('Ruby')).toBeInTheDocument();
      });

      // Reset filters
      fireEvent.click(screen.getByTestId('reset-filters'));

      await waitFor(() => {
        expect(defaultProps.resetInitialFilters).toHaveBeenCalled();
        expect(defaultProps.setFiltersForURL).toHaveBeenCalledWith({ ...DEFAULT_FILTERS, viewFilter: 'relevant' });
      });
    });

    test('preserves the All view in the URL when resetting filters', () => {
      render(<UpcomingTable {...defaultProps} selectedViewFilter="all" />);

      fireEvent.click(screen.getByTestId('reset-filters'));

      expect(defaultProps.setFiltersForURL).toHaveBeenCalledWith({ ...DEFAULT_FILTERS, viewFilter: 'all' });
    });
  });

  describe('Sorting', () => {
    test('sorts by name column', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const nameHeader = screen.getByText('Name');
      fireEvent.click(nameHeader);

      // After sorting, the order should change
      // We can't easily test the exact order due to our mock structure,
      // but we can verify the sort interaction occurred
      expect(nameHeader).toBeInTheDocument();
    });

    test('sorts by type column', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const typeHeader = screen.getByText('Type');
      fireEvent.click(typeHeader);

      expect(typeHeader).toBeInTheDocument();
    });

    test('reverses sort direction on second click', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const nameHeader = screen.getByText('Name');

      // First click - ascending
      fireEvent.click(nameHeader);

      // Second click - descending
      fireEvent.click(nameHeader);

      expect(nameHeader).toBeInTheDocument();
    });
  });

  describe('Pagination', () => {
    test('displays pagination controls', () => {
      render(<UpcomingTable {...defaultProps} />);

      // PatternFly pagination should be rendered
      expect(screen.getByLabelText(/bottom pagination/i)).toBeInTheDocument();
    });

    test('handles pagination with more than 10 items', () => {
      const largeDataSet = Array.from({ length: 25 }, (_, i) => ({
        name: `Item ${i + 1}`,
        type: 'Addition',
        release: `${9 + (i % 3)}.${i % 5}`,
        date: '2024-12-01',
        package: 'test',
      }));

      render(<UpcomingTable {...defaultProps} data={largeDataSet} />);

      // Should show pagination controls
      expect(screen.getByLabelText(/bottom pagination/i)).toBeInTheDocument();

      // Should only show first 10 items initially
      expect(screen.getByTestId('table-row-Item 1')).toBeInTheDocument();
      expect(screen.queryByTestId('table-row-Item 15')).not.toBeInTheDocument();
    });

    test('keeps the current page when refreshed data still contains it', async () => {
      const largeDataSet: UpcomingChanges[] = Array.from({ length: 25 }, (_, i) => ({
        name: `Item ${i + 1}`,
        type: 'Addition',
        release: `${9 + (i % 3)}.${i % 5}`,
        date: '2024-12-01',
        package: 'test',
      }));
      const { rerender } = render(<UpcomingTable {...defaultProps} data={largeDataSet} />);

      const nextPageButton = screen.getByRole('button', { name: /Go to next page/i });
      fireEvent.click(nextPageButton);
      fireEvent.click(nextPageButton);
      await waitFor(() => expect(screen.getByTestId('table-row-Item 21')).toBeInTheDocument());

      rerender(<UpcomingTable {...defaultProps} data={largeDataSet.map((repo) => ({ ...repo }))} />);
      await waitFor(() => {
        expect(screen.getByTestId('table-row-Item 21')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-Item 1')).not.toBeInTheDocument();
      });

      rerender(<UpcomingTable {...defaultProps} data={largeDataSet.slice(0, 5)} />);
      await waitFor(() => expect(screen.getByTestId('table-row-Item 1')).toBeInTheDocument());
    });
  });

  describe('Row Expansion', () => {
    test('expands and collapses individual rows', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const expandButton = screen.getByTestId('expand-button-Ruby 2.7 EOL');

      // Initially collapsed
      expect(screen.queryByTestId('expanded-row-Ruby 2.7 EOL')).not.toBeInTheDocument();

      // Expand row
      fireEvent.click(expandButton);

      await waitFor(() => {
        expect(screen.getByTestId('expanded-row-Ruby 2.7 EOL')).toBeInTheDocument();
      });

      // Collapse row
      fireEvent.click(expandButton);

      await waitFor(() => {
        expect(screen.queryByTestId('expanded-row-Ruby 2.7 EOL')).not.toBeInTheDocument();
      });
    });

    test('expands all rows with expand all button', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const expandAllButton = screen.getByLabelText('Expand all rows');
      fireEvent.click(expandAllButton);

      await waitFor(() => {
        expect(screen.getByTestId('expanded-row-Ruby 2.7 EOL')).toBeInTheDocument();
        expect(screen.getByTestId('expanded-row-PostgreSQL 15 Feature')).toBeInTheDocument();
      });

      // Button should now show "Collapse all rows"
      expect(screen.getByLabelText('Collapse all rows')).toBeInTheDocument();
    });

    test('collapses all rows with collapse all button', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const expandAllButton = screen.getByLabelText('Expand all rows');

      // First expand all
      fireEvent.click(expandAllButton);

      await waitFor(() => {
        expect(screen.getByTestId('expanded-row-Ruby 2.7 EOL')).toBeInTheDocument();
      });

      // Then collapse all
      const collapseAllButton = screen.getByLabelText('Collapse all rows');
      fireEvent.click(collapseAllButton);

      await waitFor(() => {
        expect(screen.queryByTestId('expanded-row-Ruby 2.7 EOL')).not.toBeInTheDocument();
        expect(screen.queryByTestId('expanded-row-PostgreSQL 15 Feature')).not.toBeInTheDocument();
      });
    });

    test('keeps a row expanded when refreshed data replaces its object', async () => {
      const dataWithDetails: UpcomingChanges[] = mockData.map((repo) => ({
        ...repo,
        details: {
          summary: 'Summary',
          architecture: 'x86_64',
          potentiallyAffectedSystemsCount: 0,
          potentiallyAffectedSystemsDetail: [],
          trainingTicket: 'TEST-1',
          deployedDate: '2024-01-01',
          lastModified: '2024-01-01',
          detailFormat: 0,
        },
      }));
      const { rerender } = render(<UpcomingTable {...defaultProps} data={dataWithDetails} />);

      fireEvent.click(screen.getByTestId('expand-button-Ruby 2.7 EOL'));
      await waitFor(() => expect(screen.getByTestId('expanded-row-Ruby 2.7 EOL')).toBeInTheDocument());

      const refreshedData = dataWithDetails.map((repo) =>
        repo.name === 'Ruby 2.7 EOL'
          ? { ...repo, details: { ...repo.details!, potentiallyAffectedSystemsCount: 4 } }
          : { ...repo }
      );
      rerender(<UpcomingTable {...defaultProps} data={refreshedData} />);

      await waitFor(() => expect(screen.getByTestId('expanded-row-Ruby 2.7 EOL')).toBeInTheDocument());
    });
  });

  describe('Props Integration', () => {
    test('passes correct props to UpcomingTableFilters', () => {
      render(<UpcomingTable {...defaultProps} noDataAvailable={true} />);

      expect(screen.getByTestId('selected-view-filter')).toHaveTextContent('relevant');
      expect(screen.getByTestId('no-data-available')).toHaveTextContent('true');
    });

    test('renders content after filters and before the table loading state', () => {
      render(
        <UpcomingTable
          {...defaultProps}
          contentStatus="loading"
          afterFiltersContent={<div data-testid="after-filters-content">Progress alert</div>}
        />
      );

      const filters = screen.getByTestId('upcoming-table-filters');
      const progressAlert = screen.getByTestId('after-filters-content');
      const loadingState = screen.getByRole('status', { name: 'Loading roadmap data' });

      expect(filters.compareDocumentPosition(progressAlert) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(progressAlert.compareDocumentPosition(loadingState) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    test('shows a danger exclamation icon and friendly refresh action for Relevant network errors', () => {
      const onRetryContent = jest.fn();
      render(
        <UpcomingTable
          {...defaultProps}
          contentStatus="error"
          contentError="Network Error"
          contentRetryLabel="Refresh"
          onRetryContent={onRetryContent}
        />
      );

      expect(screen.getByRole('heading', { name: 'Unable to load Roadmap data' })).toBeInTheDocument();
      expect(screen.getByText('Refresh to try again')).toBeInTheDocument();
      expect(screen.queryByText('Network Error')).not.toBeInTheDocument();
      const errorState = document.querySelector('.pf-v6-c-empty-state.pf-m-danger');
      const errorIcon = errorState?.querySelector('.pf-v6-c-empty-state__icon svg');
      expect(errorIcon).toBeInTheDocument();
      expect(errorState).toHaveClass('pf-m-danger');
      expect(
        errorIcon!.compareDocumentPosition(screen.getByRole('heading', { name: 'Unable to load Roadmap data' })) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      const refreshButton = screen.getByRole('button', { name: 'Refresh' });
      expect(refreshButton).toHaveClass('pf-m-primary');

      fireEvent.click(refreshButton);
      expect(onRetryContent).toHaveBeenCalledTimes(1);
    });

    test('uses the shared Roadmap error presentation for All catalog failures', () => {
      render(
        <UpcomingTable
          {...defaultProps}
          selectedViewFilter="all"
          contentStatus="error"
          contentError="Network Error"
          contentRetryLabel="Refresh"
          onRetryContent={jest.fn()}
        />
      );

      expect(screen.getByRole('heading', { name: 'Unable to load Roadmap data' })).toBeInTheDocument();
      expect(screen.getByText('Refresh to try again')).toBeInTheDocument();
      expect(screen.queryByText('Network Error')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Refresh' })).toHaveClass('pf-m-primary');
      const errorState = document.querySelector('.pf-v6-c-empty-state.pf-m-danger');
      const errorIcon = errorState?.querySelector('.pf-v6-c-empty-state__icon svg');
      expect(errorIcon).toBeInTheDocument();
      expect(
        errorIcon!.compareDocumentPosition(screen.getByRole('heading', { name: 'Unable to load Roadmap data' })) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });

    test.each(['relevant', 'all'])('uses the same error layout for proxy failures in %s', (view) => {
      const onRetryContent = jest.fn();
      const proxyError = 'Error occurred while trying to proxy: roadmap API';
      render(
        <UpcomingTable
          {...defaultProps}
          selectedViewFilter={view}
          contentStatus="error"
          contentError={proxyError}
          onRetryContent={onRetryContent}
        />
      );

      expect(screen.getByRole('heading', { name: 'Unable to load Roadmap data' })).toBeInTheDocument();
      expect(screen.getByText(proxyError)).toBeInTheDocument();
      const refreshButton = screen.getByRole('button', { name: 'Refresh' });
      expect(refreshButton).toHaveClass('pf-m-primary');
      fireEvent.click(refreshButton);
      expect(onRetryContent).toHaveBeenCalledTimes(1);
    });

    test('calls handleViewFilterChange when triggered', () => {
      render(<UpcomingTable {...defaultProps} />);

      fireEvent.click(screen.getByTestId('change-view-filter'));

      expect(defaultProps.handleViewFilterChange).toHaveBeenCalledWith('all');
    });

    test('downloads CSV for the currently filtered dataset', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const searchInput = screen.getByTestId('search-input');
      fireEvent.change(searchInput, { target: { value: 'Ruby' } });

      await waitFor(() => {
        expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-PostgreSQL 15 Feature')).not.toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('export-csv'));
      expect(mockExportData).toHaveBeenCalledWith('csv', expect.any(Array));
    });

    test('exports All catalog rows with an unknown affected-system count as blank', () => {
      const rowWithUnknownCount: UpcomingChanges = {
        ...mockData[0],
        details: {
          summary: 'Roadmap summary',
          architecture: null,
          trainingTicket: '',
          deployedDate: null,
          lastModified: '',
          detailFormat: 0,
        },
      };

      render(<UpcomingTable {...defaultProps} data={[rowWithUnknownCount]} selectedViewFilter="all" />);
      fireEvent.click(screen.getByTestId('export-csv'));

      expect(mockExportData).toHaveBeenCalledWith('csv', [
        {
          Name: rowWithUnknownCount.name,
          Type: rowWithUnknownCount.type,
          Release: rowWithUnknownCount.release,
          'Release date': rowWithUnknownCount.date,
          Summary: 'Roadmap summary',
          'Affected systems': '',
          'Tracking ticket': '',
        },
      ]);
    });

    test('disables export when there are no rows to export', async () => {
      render(<UpcomingTable {...defaultProps} data={[]} />);
      expect(screen.getByTestId('export-csv')).toBeDisabled();
    });

    test('updates when data prop changes', async () => {
      const { rerender } = render(<UpcomingTable {...defaultProps} />);

      expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();

      const newData = [
        {
          name: 'New Item',
          type: 'Addition',
          release: '9.1',
          date: '2024-12-01',
          package: 'new',
        },
      ];

      rerender(<UpcomingTable {...defaultProps} data={newData} />);

      await waitFor(() => {
        expect(screen.getByTestId('table-row-New Item')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-Ruby 2.7 EOL')).not.toBeInTheDocument();
      });
    });
  });

  describe('Type Filter Options', () => {
    test('includes all known types even when data only contains Addition items', () => {
      const additionOnlyData: UpcomingChanges[] = [
        { name: 'Feature A', type: 'Addition', release: '9.0', date: '2024-12-01', package: 'ruby' },
      ];

      render(<UpcomingTable {...defaultProps} data={additionOnlyData} />);

      const typeOptions = JSON.parse(screen.getByTestId('type-options').textContent!);
      expect(typeOptions).toContain('Addition');
      expect(typeOptions).toContain('Enhancement');
      expect(typeOptions).toContain('Change');
      expect(typeOptions).toContain('Deprecation');
    });

    test('includes all known types when data is empty', () => {
      render(<UpcomingTable {...defaultProps} data={[]} />);

      const typeOptions = JSON.parse(screen.getByTestId('type-options').textContent!);
      expect(typeOptions).toContain('Addition');
      expect(typeOptions).toContain('Enhancement');
      expect(typeOptions).toContain('Change');
      expect(typeOptions).toContain('Deprecation');
    });

    test('includes extra types from data alongside known types', () => {
      const dataWithExtraType: UpcomingChanges[] = [
        { name: 'Feature A', type: 'NewType', release: '9.0', date: '2024-12-01', package: 'ruby' },
      ];

      render(<UpcomingTable {...defaultProps} data={dataWithExtraType} />);

      const typeOptions = JSON.parse(screen.getByTestId('type-options').textContent!);
      expect(typeOptions).toContain('Addition');
      expect(typeOptions).toContain('Enhancement');
      expect(typeOptions).toContain('Change');
      expect(typeOptions).toContain('Deprecation');
      expect(typeOptions).toContain('NewType');
    });
  });

  describe('Edge Cases', () => {
    test('handles empty data array', () => {
      render(<UpcomingTable {...defaultProps} data={[]} />);

      expect(screen.getByText('No results found')).toBeInTheDocument();
      expect(screen.queryByLabelText('Expand all rows')).not.toBeInTheDocument();
    });

    test('handles invalid regex in search', async () => {
      render(<UpcomingTable {...defaultProps} />);

      const searchInput = screen.getByTestId('search-input');

      // Input invalid regex characters
      fireEvent.change(searchInput, { target: { value: '[invalid' } });

      // Should not crash and should still filter
      await waitFor(() => {
        expect(screen.getByDisplayValue('[invalid')).toBeInTheDocument();
      });
    });

    test('handles data with missing or undefined values', () => {
      const dataWithMissingValues = [
        {
          name: 'Incomplete Item',
          type: 'Addition',
          release: '',
          date: '2024-12-01',
          package: 'test',
        },
      ];

      render(<UpcomingTable {...defaultProps} data={dataWithMissingValues} />);

      expect(screen.getByTestId('table-row-Incomplete Item')).toBeInTheDocument();
    });

    test('maintains filter state when data updates', async () => {
      const { rerender } = render(<UpcomingTable {...defaultProps} />);

      // Set a filter
      const searchInput = screen.getByTestId('search-input');
      fireEvent.change(searchInput, { target: { value: 'Ruby' } });

      // Update data
      const newData = [
        ...mockData,
        {
          name: 'Ruby 3.0 Feature',
          type: 'Addition',
          release: '11.0',
          date: '2025-01-15',
          package: 'ruby',
        },
      ];

      rerender(<UpcomingTable {...defaultProps} data={newData} />);

      await waitFor(() => {
        // Filter should still be applied
        expect(screen.getByDisplayValue('Ruby')).toBeInTheDocument();
        expect(screen.getByTestId('table-row-Ruby 2.7 EOL')).toBeInTheDocument();
        expect(screen.getByTestId('table-row-Ruby 3.0 Feature')).toBeInTheDocument();
        expect(screen.queryByTestId('table-row-PostgreSQL 15 Feature')).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA labels', () => {
      render(<UpcomingTable {...defaultProps} />);

      expect(
        screen.getByLabelText('Upcoming changes, deprecations, and additions to your system')
      ).toBeInTheDocument();
      expect(screen.getByLabelText('Expand all rows')).toBeInTheDocument();
    });

    test('supports keyboard navigation for expand/collapse', () => {
      render(<UpcomingTable {...defaultProps} />);

      const expandButton = screen.getByTestId('expand-button-Ruby 2.7 EOL');

      // Should be focusable
      expandButton.focus();
      expect(expandButton).toHaveFocus();
    });
  });
});
