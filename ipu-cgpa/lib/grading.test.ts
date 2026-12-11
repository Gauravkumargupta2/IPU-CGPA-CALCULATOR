import assert from "node:assert/strict";
import { gradeFor, calculate, validate, division } from "./grading";
const cases: [number, string][] = [[100,"O"],[90,"O"],[89,"A+"],[75,"A+"],[74,"A"],[65,"A"],[64,"B+"],[55,"B+"],[54,"B"],[50,"B"],[49,"C"],[45,"C"],[44,"P"],[40,"P"],[39,"F"],[0,"F"],[89.5,"A+"],[39.9,"F"]];
for (const [m, g] of cases) assert.equal(gradeFor(m).grade, g, `marks ${m}`);
const s = (marks: string, credits: string) => ({ id: marks + credits, name: "", marks, credits });
// 85(A+,9)x4 + 78(A+,9)x4 + 90(O,10)x3 + 72(A,8)x3 + 88(A+,9)x2 = 36+36+30+24+18 = 144 / 16 = 9.00
assert.equal(calculate([s("85","4"),s("78","4"),s("90","3"),s("72","3"),s("88","2")]).cgpa, 9);
// 9x4 + 7x3 + 0x3 = 57 / 10 = 5.70
assert.equal(calculate([s("80","4"),s("60","3"),s("30","3")]).cgpa, 5.7);
// 10x3 + 9x4 + 8x4 = 98/11 = 8.909 -> 8.91
assert.equal(calculate([s("95","3"),s("80","4"),s("70","4")]).cgpa, 8.91);
assert.equal(validate([s("","4")]).length, 1);
assert.equal(validate([s("101","0")]).length, 2);
assert.equal(validate([s("-1","3")]).length, 1);
assert.equal(division(6.5), "First Division"); assert.equal(division(6.49), "Second Division"); assert.equal(division(4), "Third Division");
console.log("All grading tests passed");
