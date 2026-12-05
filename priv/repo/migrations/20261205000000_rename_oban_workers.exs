defmodule Asler.Repo.Migrations.RenameObanWorkers do
  use Ecto.Migration

  @workers ~w(AssetCleanup ForkCleanup PeriodicSnapshot)

  def up, do: rename_workers("Typster", "Asler")
  def down, do: rename_workers("Asler", "Typster")

  defp rename_workers(from, to) do
    for worker <- @workers do
      execute("""
      UPDATE oban_jobs
      SET worker = '#{to}.Jobs.#{worker}'
      WHERE worker = '#{from}.Jobs.#{worker}'
      """)
    end
  end
end
