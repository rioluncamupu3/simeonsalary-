import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Receipt } from "lucide-react";

interface ExpenseItem {
  id: string;
  name: string;
  amount: number;
  isSavings?: boolean;
}

interface ExpenseTrackerProps {
  expenses: ExpenseItem[];
  onUpdateExpenses: (expenses: ExpenseItem[]) => void;
}

const defaultExpenses: ExpenseItem[] = [
  { id: "1", name: "Internet", amount: 800 },
  { id: "2", name: "Netflix", amount: 260 },
  { id: "3", name: "Apple Music", amount: 250 },
  { id: "4", name: "Little Sis", amount: 350 },
  { id: "5", name: "Mummy", amount: 200 },
  { id: "6", name: "John", amount: 1000 },
  { id: "7", name: "Savings", amount: 1000, isSavings: true },
];

export function ExpenseTracker({ expenses, onUpdateExpenses }: ExpenseTrackerProps) {
  // Note: expenses are now specific to the current period selected in the dashboard
  const [isEditing, setIsEditing] = useState(false);
  const [localExpenses, setLocalExpenses] = useState<ExpenseItem[]>(
    expenses.length > 0 ? expenses : defaultExpenses
  );
  
  // Update local expenses when props change
  useEffect(() => {
    if (expenses.length > 0) {
      setLocalExpenses(expenses);
    }
  }, [expenses]);
  const { toast } = useToast();

  // Calculate total expenses (excluding savings)
  const totalExpenses = localExpenses.reduce((sum, expense) => {
    // Don't count savings as an expense
    if (expense.isSavings) return sum;
    return sum + expense.amount;
  }, 0);
  
  // Calculate total savings
  const totalSavings = localExpenses.reduce((sum, expense) => {
    if (expense.isSavings) return sum + expense.amount;
    return sum;
  }, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SL', {
      style: 'currency',
      currency: 'SLL',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const updateExpenseAmount = (id: string, amount: number) => {
    setLocalExpenses(prev => 
      prev.map(expense => 
        expense.id === id ? { ...expense, amount } : expense
      )
    );
  };

  const updateExpenseName = (id: string, name: string) => {
    setLocalExpenses(prev => 
      prev.map(expense => 
        expense.id === id ? { ...expense, name } : expense
      )
    );
  };

  const addExpense = (isSavings = false) => {
    const newExpense: ExpenseItem = {
      id: Date.now().toString(),
      name: isSavings ? "New Savings" : "New Expense",
      amount: 0,
      isSavings: isSavings // Explicitly set isSavings property for new expenses
    };
    setLocalExpenses(prev => [...prev, newExpense]);
  };

  const removeExpense = (id: string) => {
    setLocalExpenses(prev => prev.filter(expense => expense.id !== id));
  };

  // Function to update parent component with current expenses
  const updateParentExpenses = () => {
    console.log('Updating parent with expenses:', localExpenses);
    onUpdateExpenses([...localExpenses]);
  };

  // Update parent component whenever local expenses change
  useEffect(() => {
    // Always update parent with local expenses, even during editing
    // This ensures the Monthly Summary always has the latest data
    if (localExpenses.length > 0) {
      console.log('Updating parent with expenses from useEffect');
      onUpdateExpenses([...localExpenses]);
    }
  }, [localExpenses, onUpdateExpenses]); // Include all dependencies

  const handleSave = () => {
    // Make sure to update the parent component with the latest expenses
    updateParentExpenses();
    setIsEditing(false);
    toast({
      title: "Expenses updated",
      description: `Total monthly expenses: ${formatCurrency(totalExpenses)}, Savings: ${formatCurrency(totalSavings)}`,
    });
  };

  const handleCancel = () => {
    setLocalExpenses(expenses.length > 0 ? expenses : defaultExpenses);
    setIsEditing(false);
  };

  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-primary" />
          Monthly Expenses
        </CardTitle>
        {!isEditing ? (
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Edit Expenses
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-gradient-primary hover:bg-primary-hover">
              Save
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Expenses List */}
          <div className="space-y-3">
            {localExpenses.map((expense) => (
              <div key={expense.id} className={`flex items-center gap-3 ${expense.isSavings ? 'bg-success/5 p-2 rounded-md' : ''}`}>
                <div className="flex-1">
                  {isEditing ? (
                    <Input
                      value={expense.name}
                      onChange={(e) => updateExpenseName(expense.id, e.target.value)}
                      placeholder={expense.isSavings ? "Savings name" : "Expense name"}
                      className={expense.isSavings ? "border-success/30" : ""}
                    />
                  ) : (
                    <Label className={`font-medium ${expense.isSavings ? 'text-success' : ''}`}>
                      {expense.isSavings && "💰 "}{expense.name}
                    </Label>
                  )}
                </div>
                <div className="w-32">
                  {isEditing ? (
                    <Input
                      type="number"
                      min="0"
                      step="any"
                      value={expense.amount || ""}
                      onChange={(e) => updateExpenseAmount(expense.id, Number(e.target.value) || 0)}
                      placeholder="0"
                      className={`text-right ${expense.isSavings ? "border-success/30" : ""}`}
                    />
                  ) : (
                    <p className={`text-right font-mono font-semibold ${expense.isSavings ? 'text-success' : 'text-warning'}`}>
                      {formatCurrency(expense.amount)}
                    </p>
                  )}
                </div>
                {isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeExpense(expense.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Add New Buttons */}
          {isEditing && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => addExpense(false)}
                className="w-full"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Expense Item
              </Button>
              <Button
                variant="outline"
                onClick={() => addExpense(true)}
                className="w-full bg-success/10 hover:bg-success/20 text-success hover:text-success"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Savings Item
              </Button>
            </div>
          )}

          <Separator />

          {/* Totals */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total Monthly Expenses:</span>
              <span className="text-xl font-bold text-warning font-mono">
                {formatCurrency(totalExpenses)}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total Savings:</span>
              <span className="text-xl font-bold text-success font-mono">
                {formatCurrency(totalSavings)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}