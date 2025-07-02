'use client';

import { useState, useEffect } from 'react';

export default function TemplateExporter() {
  const [template, setTemplate] = useState('');
  const [variables, setVariables] = useState<string[]>([]);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [generatedText, setGeneratedText] = useState('');

  // Extract variables from template
  useEffect(() => {
    const regex = /\{([^}]+)\}/g;
    const matches = template.match(regex);

    if (matches) {
      const extractedVariables = matches.map(match => match.slice(1, -1));
      const uniqueVariables = [...new Set(extractedVariables)];
      setVariables(uniqueVariables);

      // Initialize variable values for new variables
      setVariableValues(prev => {
        const newVariableValues = { ...prev };
        uniqueVariables.forEach(variable => {
          if (!(variable in newVariableValues)) {
            newVariableValues[variable] = '';
          }
        });

        // Remove values for variables that no longer exist
        Object.keys(newVariableValues).forEach(key => {
          if (!uniqueVariables.includes(key)) {
            delete newVariableValues[key];
          }
        });

        return newVariableValues;
      });
    } else {
      setVariables([]);
      setVariableValues({});
    }
  }, [template]);

  // Generate replaced text
  useEffect(() => {
    let result = template;
    Object.entries(variableValues).forEach(([variable, value]) => {
      const regex = new RegExp(`\\{${variable}\\}`, 'g');
      result = result.replace(regex, value);
    });
    setGeneratedText(result);
  }, [template, variableValues]);

  const handleVariableChange = (variable: string, value: string) => {
    setVariableValues(prev => ({
      ...prev,
      [variable]: value
    }));
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedText);
      alert('Generated text copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const clearAll = () => {
    setTemplate('');
    setVariables([]);
    setVariableValues({});
    setGeneratedText('');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Template Exporter
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter a template with variables in {`{variable_name}`} format, and we&apos;ll generate input fields for each variable.
          </p>

          {/* Template Input */}
          <div className="mb-6">
            <label htmlFor="template" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Template
            </label>
            <textarea
              id="template"
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              placeholder="Enter your template here. Use {variable_name} for variables.&#10;&#10;Example:&#10;Hello {name}, welcome to {company}! Your order #{order_id} has been confirmed."
              className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white resize-none"
            />
          </div>

          {/* Variables Section */}
          {variables.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Variables ({variables.length})
              </h2>
              <div className="space-y-4">
                {variables.map((variable) => (
                  <div key={variable}>
                    <label htmlFor={variable} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {variable}
                    </label>
                    <input
                      id={variable}
                      type="text"
                      value={variableValues[variable] || ''}
                      onChange={(e) => handleVariableChange(variable, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder={`Enter value for ${variable}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generated Text */}
          {template && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Generated Text
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors text-sm"
                  >
                    Copy
                  </button>
                  <button
                    onClick={clearAll}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors text-sm"
                  >
                    Clear All
                  </button>
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
                <pre className="whitespace-pre-wrap text-gray-900 dark:text-white font-mono text-sm">
                  {generatedText || 'Generated text will appear here...'}
                </pre>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4">
            <h3 className="text-lg font-medium text-blue-900 dark:text-blue-300 mb-2">
              How to use:
            </h3>
            <ul className="text-blue-800 dark:text-blue-400 space-y-1 text-sm">
              <li>1. Enter your template in the text area above</li>
              <li>2. Use {`{variable_name}`} format for variables (e.g., {`{name}`}, {`{email}`}, {`{company}`})</li>
              <li>3. Input fields will be automatically generated for each unique variable</li>
              <li>4. Fill in the values and see the generated text update in real-time</li>
              <li>5. Click &quot;Copy&quot; to copy the generated text to clipboard</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
