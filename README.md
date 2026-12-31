# RegistryCheck

Open dist/index.html directly, or serve dist on any static host. No install or build required.
Run node test.js from the repository root using Node 22.

- dist/checker.js handles decoding, reference tables and batch validation.
- dist/app.js renders 25 results at a time. CSV includes every row matching the active filter.
- dist/index.html and dist/style.css provide the interface.

Input stays in memory in the browser. Editing the input clears old results.
Valid means the format passes local checks. Registration, industry assignments,
legal status and current listing are not verified. Unknown codes and provisional
state mappings are flagged. DD and DN use historical labels. The incorporation
year is independent of state formation. Reference coverage is incomplete.

## Reference material

- [MCA registrations](https://www.mca.gov.in/Ministry/pdf/llpreg_2008.pdf)
- [MCA LLP examples](https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2009.pdf)
- [ASI manual, section 3.3.3](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf)
- [DPIIT foreign subsidiaries](https://www.dpiit.gov.in/static/uploads/2025/07/0d6159174c83f9e2800ad84cb30e4918.pdf)

## Submission

Place original unedited Markdown exports in ai-chats before submitting.
