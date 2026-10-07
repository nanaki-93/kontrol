import json
import os
import glob

for path in glob.glob('.agy/workflows/*/events.jsonl'):
    with open(path, 'r') as f:
        for line in f:
            try:
                event = json.loads(line)
                if 'step_update' in event:
                    step = event['step_update']
                    if 'action' in step and step['action'] == 'TOOL_CALL':
                        if step.get('tool_call', {}).get('name') == 'default_api:write_to_file':
                            args = step['tool_call'].get('arguments', {})
                            if args and 'pages.ts' in args.get('TargetFile', ''):
                                print(f"Found in {path}")
                                with open('pages_content.ts', 'w') as out:
                                    out.write(args.get('CodeContent'))
                                exit(0)
            except Exception as e:
                pass
