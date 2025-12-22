import * as vscode from 'vscode';

export class AviCodeActionProvider implements vscode.CodeActionProvider {

    provideCodeActions(
        document: vscode.TextDocument,
        range: vscode.Range,
        context: vscode.CodeActionContext
    ): vscode.CodeAction[] {

        const actions: vscode.CodeAction[] = [];

        for (const diagnostic of context.diagnostics) {
            if (diagnostic.code === 'avi.missingIntentHandler') {
                actions.push(
                this.createIntentHandlerFix(document, diagnostic)
                );
            }
            if (diagnostic.code === 'avi.missingMainFunction') {
                actions.push(
                this.createMainHandlerFix(document, diagnostic)
                );
            }
        }

        return actions;
    }

    private createMainHandlerFix(
        document: vscode.TextDocument,
        diagnostic: vscode.Diagnostic
    ): vscode.CodeAction {

        const action = new vscode.CodeAction(
            `Create main function`,
            vscode.CodeActionKind.QuickFix
        );

        action.diagnostics = [diagnostic];
        action.isPreferred = true;

        const edit = new vscode.WorkspaceEdit();

        const insertPosition = this.findInsertPosition(document);

        edit.insert(
            document.uri,
            insertPosition,
            `\n\nfn main() {\n  // TODO: implement main function\n}\n`
        );

        action.edit = edit;
        return action;
    }

    private createIntentHandlerFix(
        document: vscode.TextDocument,
        diagnostic: vscode.Diagnostic
    ): vscode.CodeAction {

        const handlerName = this.extractHandlerName(diagnostic.message);

        const action = new vscode.CodeAction(
        `Create handler function '${handlerName}()'`,
        vscode.CodeActionKind.QuickFix
        );

        action.diagnostics = [diagnostic];
        action.isPreferred = true;

        const edit = new vscode.WorkspaceEdit();

        const insertPosition = this.findInsertPosition(document);

        edit.insert(
        document.uri,
        insertPosition,
        `\n\nfn intent_${handlerName?.replace(".", "_")}(intent: Intent) {\n  // TODO: implement intent handler\n}\n`
        );

        action.edit = edit;
        return action;
    }

    private extractHandlerName(message: string): string | undefined {
        const match = message.match(/@([^\s]+)/);
        return match?.[1];
    }


  private findInsertPosition(document: vscode.TextDocument): vscode.Position {
    const lastLine = document.lineCount - 1;
    return new vscode.Position(lastLine, document.lineAt(lastLine).text.length);
  }
}
