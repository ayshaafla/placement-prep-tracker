export default function Dashboard() {
  return <h2>Welcome, {localStorage.getItem("name")}!</h2>;
}