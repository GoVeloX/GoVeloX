import os
import re

def compile_srs():
    srs_dir = os.path.dirname(os.path.abspath(__file__))
    root_dir = os.path.dirname(srs_dir)
    output_path = os.path.join(root_dir, "RideLink_SRS_Full.md")

    # Order of files to compile
    files = [
        "README.md",
        "01_introduction_and_description.md",
        "02_business_and_roles.md",
        "03_functional_requirements.md",
        "04_non_functional_requirements.md",
        "05_use_case_specifications.md",
        "06_uml_diagrams.md",
        "07_database_design.md",
        "08_api_specification.md",
        "09_ui_and_architecture.md",
        "10_security_and_testing.md",
        "11_risks_and_appendices.md"
    ]

    print("Starting compilation of RideLink SRS modular files...")
    compiled_content = []

    for file_name in files:
        file_path = os.path.join(srs_dir, file_name)
        if not os.path.exists(file_path):
            print(f"Warning: File {file_name} not found. Skipping...")
            continue
        
        print(f"Reading {file_name}...")
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()

        # If it's README.md, strip section 4 (How to Compile)
        if file_name == "README.md":
            content = re.sub(r"## 4\. How to Compile.*", "", content, flags=re.DOTALL)

        # Replace local file links with cleaner markdown formatting or anchor links
        # Patterns like: [link text](file://...)
        content = re.sub(r"\[([^\]]+)\]\(file:///[^\)]+\)", r"\1", content)
        
        compiled_content.append(content)
        compiled_content.append("\n\n---\n\n")

    # Join and clean ending dividers
    final_text = "".join(compiled_content).rstrip("\n- ") + "\n"

    print(f"Writing consolidated file to {output_path}...")
    with open(output_path, "w", encoding="utf-8") as out:
        out.write(final_text)

    print("Success! Consolidated SRS document generated successfully.")

if __name__ == "__main__":
    compile_srs()
