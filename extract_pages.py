import json

with open('.agy/workflows/2026-10-06T13-31-08-970Z-SP2Ft5/events.jsonl', 'r') as f:
    for line in f:
        try:
            event = json.loads(line)
            if 'step_update' in event:
                step = event['step_update']
                if 'action' in step and step['action'] == 'TOOL_CALL':
                    if step.get('tool_call', {}).get('name') == 'default_api:write_to_file':
                        args = step['tool_call'].get('arguments', {})
                        if args and 'pages.ts' in args.get('TargetFile', ''):
                            print(args.get('CodeContent'))
                            exit(0)
        except Exception as e:
            pass
