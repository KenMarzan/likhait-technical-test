import React from "react";
import { Expense } from "../types";
import { CATEGORY_EMOJIS } from "../constants/categoryEmojis";
import { COLORS } from "../constants/colors";
import { Modal } from "../vibes";
import { formatDisplayDate } from "../utils/expenseUtils";

type SortField = "amount" | "count" | "name";
type SortDirection = "asc" | "desc";

const SORT_FIELDS: { field: SortField; label: string }[] = [
  { field: "amount", label: "Amount" },
  { field: "count", label: "Transactions" },
  { field: "name", label: "Name" },
];

interface SortCriterion {
  field: SortField;
  direction: SortDirection;
}

function compareByField(a: CategoryData, b: CategoryData, field: SortField): number {
  switch (field) {
    case "count":
      return a.count - b.count;
    case "name":
      return a.category.localeCompare(b.category);
    case "amount":
    default:
      return a.amount - b.amount;
  }
}

function sortCategories(
  categories: CategoryData[],
  criteria: SortCriterion[],
): CategoryData[] {
  if (criteria.length === 0) return categories;

  return [...categories].sort((a, b) => {
    for (const { field, direction } of criteria) {
      const result = compareByField(a, b, field);
      if (result !== 0) return direction === "desc" ? -result : result;
    }
    return 0;
  });
}

interface CategoryData {
  category: string;
  amount: number;
  count: number;
}

interface CategoryBreakdownProps {
  categories: CategoryData[];
  expenses: Expense[];
  total: number;
  totalCount: number;
}

const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({
  categories,
  expenses,
  total,
  totalCount,
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(true);
  const [sortCriteria, setSortCriteria] = React.useState<SortCriterion[]>([
    { field: "amount", direction: "desc" },
  ]);
  const [expandedCategory, setExpandedCategory] = React.useState<string | null>(null);

  const sortedCategories = React.useMemo(
    () => sortCategories(categories, sortCriteria),
    [categories, sortCriteria],
  );

  const handleSortFieldClick = (field: SortField) => {
    setSortCriteria((prev) => {
      const index = prev.findIndex((criterion) => criterion.field === field);
      if (index === -1) {
        return [...prev, { field, direction: "desc" }];
      }
      if (prev[index].direction === "desc") {
        return prev.map((criterion, i) =>
          i === index ? { ...criterion, direction: "asc" } : criterion,
        );
      }
      return prev.filter((criterion) => criterion.field !== field);
    });
  };

  const formatAmount = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  const containerStyle: React.CSSProperties = {
    background: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    overflow: "hidden",
  };

  const totalStyle: React.CSSProperties = {
    padding: "16px 24px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    borderBottom: `1px solid ${COLORS.secondary.s04}`,
    background: COLORS.secondary.s01,
    cursor: "pointer",
  };

  const totalLabelStyle: React.CSSProperties = {
    fontSize: "14px",
    fontWeight: 600,
    color: COLORS.secondary.s08,
    letterSpacing: "0.05em",
  };

  const totalAmountStyle: React.CSSProperties = {
    fontSize: "32px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
  };

  const totalCountStyle: React.CSSProperties = {
    fontSize: "14px",
    color: COLORS.secondary.s07,
    marginLeft: "auto",
  };

  const toggleButtonStyle: React.CSSProperties = {
    width: "32px",
    height: "32px",
    background: COLORS.secondary.s03,
    border: "none",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: COLORS.secondary.s08,
    transition: "all 0.2s",
    flexShrink: 0,
  };

  const listStyle: React.CSSProperties = {
    padding: "8px",
  };

  const sortBarStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    padding: "0 8px 12px",
  };

  const sortPillsRowStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    flexWrap: "nowrap",
  };

  const sortLabelStyle: React.CSSProperties = {
    fontSize: "13px",
    fontWeight: 600,
    color: COLORS.secondary.s07,
    marginRight: "2px",
    flexShrink: 0,
  };

  const sortHintStyle: React.CSSProperties = {
    fontSize: "12px",
    color: COLORS.secondary.s06,
  };

  const getSortPillStyle = (active: boolean): React.CSSProperties => ({
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "6px 12px",
    fontSize: "13px",
    fontWeight: 600,
    border: "none",
    borderRadius: "999px",
    cursor: "pointer",
    transition: "all 0.2s",
    whiteSpace: "nowrap",
    flexShrink: 0,
    background: active ? COLORS.primary.p05 : COLORS.secondary.s02,
    color: active ? "white" : COLORS.secondary.s08,
  });

  const sortPriorityBadgeStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "16px",
    height: "16px",
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.3)",
    fontSize: "11px",
    fontWeight: 700,
  };

  const itemStyle: React.CSSProperties = {
    padding: "16px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: COLORS.secondary.s01,
    borderRadius: "8px",
    marginBottom: "8px",
    transition: "all 0.2s",
    cursor: "pointer",
  };

  const transactionListStyle: React.CSSProperties = {
    margin: "0 8px 8px",
    padding: "8px 16px",
    background: COLORS.secondary.s01,
    borderRadius: "8px",
  };

  const transactionRowStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "10px 0",
    borderBottom: `1px solid ${COLORS.secondary.s03}`,
  };

  const transactionInfoStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    minWidth: 0,
  };

  const transactionDescStyle: React.CSSProperties = {
    fontSize: "15px",
    fontWeight: 500,
    color: COLORS.secondary.s09,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  };

  const transactionDateStyle: React.CSSProperties = {
    fontSize: "13px",
    color: COLORS.secondary.s07,
  };

  const transactionAmountStyle: React.CSSProperties = {
    fontSize: "15px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
    flexShrink: 0,
  };

  const itemInfoStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  };

  const itemIconStyle: React.CSSProperties = {
    fontSize: "32px",
    width: "48px",
    height: "48px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "white",
    borderRadius: "10px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
  };

  const itemDetailsStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  };

  const itemNameStyle: React.CSSProperties = {
    fontSize: "18px",
    fontWeight: 600,
    color: COLORS.secondary.s10,
  };

  const itemCountStyle: React.CSSProperties = {
    fontSize: "14px",
    color: COLORS.secondary.s07,
  };

  const itemAmountStyle: React.CSSProperties = {
    fontSize: "24px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
  };

  return (
    <div style={containerStyle}>
      <div
        style={totalStyle}
        onClick={() => setIsCollapsed(!isCollapsed)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsCollapsed(!isCollapsed);
          }
        }}
      >
        <span style={totalLabelStyle}>TOTAL:</span>
        <span style={totalAmountStyle}>{formatAmount(total)}</span>
        <span style={totalCountStyle}>({totalCount} transactions)</span>
        <button
          style={toggleButtonStyle}
          aria-label={isCollapsed ? "Expand" : "Collapse"}
          onClick={(e) => {
            e.stopPropagation();
            setIsCollapsed(!isCollapsed);
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = COLORS.secondary.s04;
            e.currentTarget.style.color = COLORS.secondary.s10;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = COLORS.secondary.s03;
            e.currentTarget.style.color = COLORS.secondary.s08;
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            style={{
              transform: isCollapsed ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          >
            <path d="M8 11l-5-5h10z" />
          </svg>
        </button>
      </div>

      <Modal
        isOpen={!isCollapsed}
        onClose={() => setIsCollapsed(true)}
        title="Category Breakdown"
      >
        <div style={sortBarStyle}>
          <div style={sortPillsRowStyle}>
            <span style={sortLabelStyle}>Sort by</span>
            {SORT_FIELDS.map(({ field, label }) => {
              const priority = sortCriteria.findIndex((c) => c.field === field);
              const active = priority !== -1;
              return (
                <button
                  key={field}
                  style={getSortPillStyle(active)}
                  onClick={() => handleSortFieldClick(field)}
                >
                  {label}
                  {active && (
                    <>
                      <span aria-hidden="true">
                        {sortCriteria[priority].direction === "desc" ? "↓" : "↑"}
                      </span>
                      {sortCriteria.length > 1 && (
                        <span style={sortPriorityBadgeStyle}>{priority + 1}</span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {sortCriteria.length > 1 && (
            <span style={sortHintStyle}>
              Sorting by {sortCriteria.length} criteria in priority order — click a pill again to flip direction, a third time to remove it
            </span>
          )}
        </div>
        <div style={listStyle}>
          {sortedCategories.map((category) => {
            const isExpanded = expandedCategory === category.category;
            const categoryExpenses = expenses.filter(
              (expense) => expense.category === category.category,
            );

            return (
              <React.Fragment key={category.category}>
                <div
                  style={itemStyle}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setExpandedCategory(isExpanded ? null : category.category)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setExpandedCategory(isExpanded ? null : category.category);
                    }
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = COLORS.secondary.s02;
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(0, 0, 0, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = COLORS.secondary.s01;
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div style={itemInfoStyle}>
                    <span style={itemIconStyle}>
                      {CATEGORY_EMOJIS[category.category] || "📊"}
                    </span>
                    <div style={itemDetailsStyle}>
                      <div style={itemNameStyle}>{category.category}</div>
                      <div style={itemCountStyle}>
                        {category.count} transaction
                        {category.count !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>
                  <div style={itemAmountStyle}>{formatAmount(category.amount)}</div>
                </div>

                {isExpanded && (
                  <div style={transactionListStyle}>
                    {categoryExpenses.map((expense, index) => (
                      <div
                        key={expense.id}
                        style={{
                          ...transactionRowStyle,
                          borderBottom:
                            index === categoryExpenses.length - 1
                              ? "none"
                              : transactionRowStyle.borderBottom,
                        }}
                      >
                        <div style={transactionInfoStyle}>
                          <span style={transactionDescStyle}>
                            {expense.description}
                          </span>
                          <span style={transactionDateStyle}>
                            {formatDisplayDate(new Date(expense.date))}
                          </span>
                        </div>
                        <span style={transactionAmountStyle}>
                          {formatAmount(Number(expense.amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};

export default CategoryBreakdown;
