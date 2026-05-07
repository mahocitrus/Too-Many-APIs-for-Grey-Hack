//---for npc target---
//use command nslookup www.OpenRshell.org to get ip for open rshell service website.
//use funny game mail, put ip in, port 1222.

//---for player target---
//include_lib(current_path + "/metaxploit.so").rshell_client(nslookup("www.openRshell.org"), 1222, "ps") //code commented out so you dont accidentally rshell yourself

//---the below is the code to access rshelled target from one of the methods above---
import_code("/root/rshellAPI.src")
metaxploit = include_lib(current_path + "/metaxploit.so")
rshellApi = getRshellAPI(metaxploit)
if not rshellApi then exit("open rshell API down.")
if not rshellApi.testConnection then exit("open rshell API down.")
while true
    ip = user_input("Enter victim public IP: ")
    shells = rshellApi.getRshells(ip)
    if not shells isa list then exit("open rshell API down.")
    if shells then break
    print("no rshells found for this public IP!")
end while
print(shells.len + " shell(s) connected!\n<b>Select a shell to start a terminal:</b>")
toPrint = ""
for i in shells.indexes
    toPrint = toPrint + "<b>Shell (" + (i + 1) + ")</b>\nPublic IP: " + host_computer(@shells[i]).public_ip + "\nLocal IP: " + host_computer(@shells[i]).local_ip + "\n-----------\n"
end for
print(toPrint)
option = user_input("Select shell>").to_int
print("Starting shell #" + option)
start_terminal(@shells[option - 1])