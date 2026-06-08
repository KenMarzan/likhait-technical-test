require 'rails_helper'

RSpec.describe "Api::Expenses", type: :request do
  let!(:food_category) { Category.create!(name: "Food") }
  let!(:transport_category) { Category.create!(name: "Transport") }

  describe "GET /api/expenses" do
  let!(:expense1) { Expense.create!(description: "Lunch", amount: 100.00, category: food_category, date: Date.today) }
  let!(:expense2) { Expense.create!(description: "Taxi", amount: 50.00, category: transport_category, date: Date.today) }

    it "returns all expenses with category information" do
      get "/api/expenses"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(2)
    end

    it "orders expenses by their expense date descending, regardless of creation order" do
      # Created first (older created_at) but its expense date is the most recent
      newer_by_date = Expense.create!(description: "Recent expense entered first", amount: 10.00, category: food_category, date: Date.new(2026, 5, 1))
      # Created after (more recent created_at) but its expense date is older
      older_by_date = Expense.create!(description: "Old expense entered later", amount: 10.00, category: food_category, date: Date.new(2024, 1, 1))

      get "/api/expenses"

      json = JSON.parse(response.body)
      ids_in_order = json.map { |expense| expense["id"] }

      expect(ids_in_order.index(newer_by_date.id)).to be < ids_in_order.index(older_by_date.id)
    end
  end

  describe "GET /api/expenses?year=&month=" do
    it "filters expenses by their expense date, not their creation timestamp" do
      matching = Expense.create!(description: "March 2024 expense", amount: 15.00, category: food_category, date: Date.new(2024, 3, 15))
      non_matching = Expense.create!(description: "Today's expense", amount: 15.00, category: food_category, date: Date.today)

      get "/api/expenses", params: { year: 2024, month: 3 }

      json = JSON.parse(response.body)
      ids = json.map { |expense| expense["id"] }

      expect(ids).to include(matching.id)
      expect(ids).not_to include(non_matching.id)
    end
  end

  describe "POST /api/expenses" do
    context "with valid parameters" do
      let(:valid_params) do
        {
          expense: {
            description: "Team Lunch",
            amount: 150.50,
            category_id: food_category.id,
            date: Date.today
          }
        }
      end

      it "creates a new expense" do
        expect {
          post "/api/expenses", params: valid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["description"]).to eq("Team Lunch")
        expect(json["amount"]).to eq("150.5")
      end
    end

    context "with invalid parameters" do
      it "with negative amounts" do
        invalid_params = {
          expense: {
            description: "Invalid expense",
            amount: -100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
      end

      it "with empty descriptions" do
        invalid_params = {
          expense: {
            description: "",
            amount: 100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
      end
    end
  end
end
