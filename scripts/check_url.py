import requests

url = "https://bey.chat/8a4d9ab9-2f97-4f25-9328-7ca542269fec"
try:
    response = requests.get(url)
    print(f"Status Code: {response.status_code}")
    if "Agent Not Found" in response.text:
        print("Response contains 'Agent Not Found'")
    else:
        print("Response does NOT contain 'Agent Not Found'")
except Exception as e:
    print(f"Error: {e}")
