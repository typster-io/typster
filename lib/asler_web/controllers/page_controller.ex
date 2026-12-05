defmodule AslerWeb.PageController do
  use AslerWeb, :controller

  def home(conn, _params) do
    conn
    |> put_root_layout(html: {AslerWeb.Layouts, :marketing})
    |> render(:home)
  end
end
