defmodule Asler.Repo do
  @moduledoc "Ecto repository for Asler's database access"
  use Ecto.Repo,
    otp_app: :asler,
    adapter: Ecto.Adapters.Postgres
end
