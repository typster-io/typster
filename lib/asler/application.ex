defmodule Asler.Application do
  # See https://hexdocs.pm/elixir/Application.html
  # for more information on OTP Applications
  @moduledoc false

  use Application

  @impl true
  def start(_type, _args) do
    children = [
      TwMerge.Cache,
      AslerWeb.Telemetry,
      Asler.Repo,
      {DNSCluster, query: Application.get_env(:asler, :dns_cluster_query) || :ignore},
      {Phoenix.PubSub, name: Asler.PubSub},
      AslerWeb.Presence,
      # Real-time collaborative editing: one Yjs SharedDoc process per open file,
      # registered by file id and supervised dynamically.
      {Registry, keys: :unique, name: Asler.Collab.Registry},
      {DynamicSupervisor, strategy: :one_for_one, name: Asler.Collab.DocSupervisor},
      {Oban, Application.get_env(:asler, Oban)},
      # Start to serve requests, typically the last entry
      AslerWeb.Endpoint
    ]

    # See https://hexdocs.pm/elixir/Supervisor.html
    # for other strategies and supported options
    opts = [strategy: :one_for_one, name: Asler.Supervisor]
    Supervisor.start_link(children, opts)
  end

  # Tell Phoenix to update the endpoint configuration
  # whenever the application is updated.
  @impl true
  def config_change(changed, _new, removed) do
    AslerWeb.Endpoint.config_change(changed, removed)
    :ok
  end
end
