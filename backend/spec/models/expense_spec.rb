require 'rails_helper'

RSpec.describe Expense, type: :model do
  let(:category) { Category.create!(name: "Expense Spec Category") }

  describe "date validation" do
    it "is invalid with a date in the future" do
      expense = Expense.new(description: "Lunch", amount: 100.00, category: category, date: Date.tomorrow)

      expect(expense).not_to be_valid
      expect(expense.errors[:date]).to include("can't be in the future")
    end

    it "is valid with today's date" do
      expense = Expense.new(description: "Lunch", amount: 100.00, category: category, date: Date.current)

      expect(expense).to be_valid
    end

    it "is valid with a past date" do
      expense = Expense.new(description: "Lunch", amount: 100.00, category: category, date: Date.yesterday)

      expect(expense).to be_valid
    end
  end
end
