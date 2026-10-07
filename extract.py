import json
with open('.agy/workflows/2026-10-06T13-31-08-970Z-SP2Ft5/task-1-attempt-1-execute.native.jsonl', 'r') as f:
    for line in f:
        try:
            event = json.loads(line)
            if 'step_update' in event:
                step = event['step_update']
                if 'action' in step and step['action'] == 'TOOL_CALL':
                    args = step.get('tool_call', {}).get('arguments', {})
                    name = step.get('tool_call', {}).get('name', '')
                    if name == 'default_api:write_to_file':
                        path = args.get('TargetFile', '')
                        if 'pages.ts' in path:
                            with open('web/server/news/pages.ts', 'w') as out:
                                out.write(args.get('CodeContent', ''))
                            print(f"Wrote {path}")
                        if 'news-dates.ts' in path:
                            with open('web/shared/news-dates.ts', 'w') as out:
                                out.write(args.get('CodeContent', ''))
                            print(f"Wrote {path}")
                    elif name == 'default_api:replace_file_content':
                        # not sure if they created it with replace_file_content but just in case
                        pass
        except:
            pass
