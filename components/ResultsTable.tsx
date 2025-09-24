export default function ResultsTable({ data }:{data:{name:string,age:number,condition:string}[]}) {
  return (
    <div className="text-black rounded shadow p-4">
      <h2 className="font-semibold mb-2">Patients</h2>
      <table className="w-full text-left">
        <thead>
          <tr><th>Name</th><th>Age</th><th>Condition</th></tr>
        </thead>
        <tbody>
          {data.length === 0 ? <tr><td colSpan={3}>No results</td></tr> :
            data.map((p,i)=><tr key={i}><td>{p.name}</td><td>{p.age}</td><td>{p.condition}</td></tr>)
          }
        </tbody>
      </table>
    </div>
  );
}
