defmodule AslerWeb.PageControllerTest do
  use AslerWeb.ConnCase

  test "GET /", %{conn: conn} do
    conn = get(conn, ~p"/")
    assert html_response(conn, 200) =~ "Write Typst."
  end
end
