import { useState } from "react";
import * as XLSX from "xlsx";

function App() {
  const [items, setItems] = useState([]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(sheet);
      setItems(json);
    };
    reader.readAsArrayBuffer(file);
  };

  const calculateAMC = (invoiceValue, uatDate) => {
    const warrantyYears = 3;
    const amcYears = 4;
    const amcRates = [0.2, 0.225, 0.275, 0.3]; // % distribution of AMC cost
    const warrantyEnd = new Date(uatDate);
    warrantyEnd.setFullYear(warrantyEnd.getFullYear() + warrantyYears);
    const amcStart = new Date(warrantyEnd);

    const schedule = [];
    let totalWithGST = 0;

    for (let i = 0; i < amcYears; i++) {
      const yearStart = new Date(amcStart);
      yearStart.setFullYear(amcStart.getFullYear() + i);
      const yearEnd = new Date(yearStart);
      yearEnd.setFullYear(yearEnd.getFullYear() + 1);

      const amcValue = invoiceValue * 0.4 * amcRates[i]; // 40% over 4 years
      const amcWithGST = amcValue * 1.18;

      totalWithGST += amcWithGST;

      schedule.push({
        year: i + 1,
        start: yearStart.toDateString(),
        end: yearEnd.toDateString(),
        value: amcValue.toFixed(2),
        valueWithGST: amcWithGST.toFixed(2),
      });
    }

    return {
      warrantyEnd,
      amcStart,
      schedule,
      totalWithGST: totalWithGST.toFixed(2),
    };
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6 text-center">AMC Dashboard</h1>

      <div className="mb-6 text-center">
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFileUpload}
          className="block mx-auto border p-2 rounded bg-white shadow"
        />
      </div>

      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">Product</th>
            <th className="border p-2">Invoice No</th>
            <th className="border p-2">Invoice Value</th>
            <th className="border p-2">Quantity</th>
            <th className="border p-2">UAT Date</th>
            <th className="border p-2">Warranty End</th>
            <th className="border p-2">AMC Start</th>
            <th className="border p-2">AMC Schedule (with 18% GST)</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row, idx) => {
            const { warrantyEnd, amcStart, schedule, totalWithGST } =
              calculateAMC(row["Invoice Value"], row["UAT Date"]);
            return (
              <>
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="border p-2">{row["Product"]}</td>
                  <td className="border p-2">{row["Invoice Number"]}</td>
                  <td className="border p-2">₹{row["Invoice Value"]}</td>
                  <td className="border p-2">{row["Quantity"]}</td>
                  <td className="border p-2">{row["UAT Date"]}</td>
                  <td className="border p-2">{warrantyEnd.toDateString()}</td>
                  <td className="border p-2">{amcStart.toDateString()}</td>
                  <td className="border p-2">
                    <ul className="list-disc pl-5 text-left">
                      {schedule.map((s, i) => (
                        <li key={i}>
                          Year {s.year}: {s.start} – {s.end} → ₹{s.valueWithGST}
                          <span className="text-gray-500 text-sm">
                            {" "}
                            (Base: ₹{s.value})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
                <tr className="bg-gray-100 font-semibold">
                  <td colSpan={7} className="border p-2 text-right">
                    Total AMC (with GST):
                  </td>
                  <td className="border p-2">₹{totalWithGST}</td>
                </tr>
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default App;
