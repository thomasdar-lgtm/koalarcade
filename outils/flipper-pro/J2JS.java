import com.sun.source.tree.*;import com.sun.source.util.*;import javax.lang.model.element.*;import javax.lang.model.type.*;import javax.lang.model.util.*;import javax.tools.*;import java.nio.file.*;import java.util.*;import java.util.stream.*;
/* Traduit du Java simple en JavaScript, à partir de l'arbre typé de javac */
public class J2JS {
  static Trees trees;static Types types;static Elements els;static CompilationUnitTree cu;static Map<String,String[]> blocks=new LinkedHashMap<>();static Set<String> ok=new HashSet<>();static void emit(String n,StringBuilder o){if(!ok.add(n)||!blocks.containsKey(n))return;emit(blocks.get(n)[0],o);o.append(blocks.get(n)[1]);}static StringBuilder main=new StringBuilder(),post=new StringBuilder();static final String PK="com.dozingcatsoftware";
  static final Set<String> RES=Set.of("function","in","let","var","delete","export","typeof","with","arguments","eval","yield","await","debugger","of");
  static String id(String n){return RES.contains(n)?n+"_":n;}
  static boolean user(Element e){while(e!=null&&!(e instanceof PackageElement))e=e.getEnclosingElement();return e!=null&&e.toString().startsWith(PK);}
  static String cn(TypeElement t){String n=t.getSimpleName().toString();Element o=t.getEnclosingElement();return o instanceof TypeElement?cn((TypeElement)o)+"$"+n:n;}
  static String mn(ExecutableElement m){String n=m.getSimpleName().toString();if(n.equals("<init>"))n="$c";int k=m.getParameters().size();
    TypeElement t=(TypeElement)m.getEnclosingElement();List<ExecutableElement> same=new ArrayList<>();for(Element e:t.getEnclosedElements())if(e instanceof ExecutableElement x&&x.getSimpleName().equals(m.getSimpleName())&&x.getParameters().size()==k)same.add(x);
    String r=n+"$"+k;if(same.size()>1)r+="_"+m.getParameters().stream().map(p->types.erasure(p.asType()).toString().replaceAll(".*\\.","").replace("[]","A")).collect(Collectors.joining("_"));return r;}
  static boolean integral(TypeMirror t){if(t==null)return false;try{if(!t.getKind().isPrimitive())t=types.unboxedType(t);}catch(Exception e){return false;}return switch(t.getKind()){case INT,LONG,SHORT,BYTE,CHAR->true;default->false;};}
  static class G extends TreePathScanner<String,Void>{
    TypeMirror ty(Tree t){return trees.getTypeMirror(new TreePath(getCurrentPath(),t));}
    Element el(Tree t){return trees.getElement(new TreePath(getCurrentPath(),t));}
    String x(Tree t){return t==null?"":scan(t,null);}
    String args(List<? extends Tree> a){return a.stream().map(this::x).collect(Collectors.joining(","));}
    Deque<TypeElement> cls=new ArrayDeque<>();
    @Override public String visitClass(ClassTree c,Void v){TypeElement te=(TypeElement)trees.getElement(getCurrentPath());boolean anon=c.getSimpleName().length()==0;String n=anon?"":cn(te);cls.push(te);
      StringBuilder b=new StringBuilder(),f=new StringBuilder(),st=new StringBuilder(),inner=new StringBuilder();List<String> ctors=new ArrayList<>();int ord=0;
      for(Tree m:c.getMembers()){
        if(m instanceof VariableTree vt){Element e=el(m);boolean s=e.getModifiers().contains(Modifier.STATIC);String nm=id(vt.getName().toString());
          if(e.getKind()==ElementKind.ENUM_CONSTANT){NewClassTree nc=(NewClassTree)vt.getInitializer();String q=scan(new TreePath(new TreePath(getCurrentPath(),m),nc).getLeaf(),null);st.append("$st("+n+",'"+nm+"',()=>$en("+q+",'"+nm+"',"+(ord++)+"));\n");}
          else{String i=vt.getInitializer()==null?def(e.asType()):scan(m,null);if(s)st.append("$st("+n+",'"+nm+"',()=>"+i+");\n");else f.append("this."+nm+"="+i+";");}}
        else if(m instanceof MethodTree mt){ExecutableElement me=(ExecutableElement)el(m);if(mt.getBody()==null)continue;if(me.getKind()==ElementKind.CONSTRUCTOR&&mt.getBody().getStatements().isEmpty()&&me.getParameters().isEmpty()&&false)continue;b.append(scan(m,null)).append("\n");}
        else if(m instanceof ClassTree){inner.append(scan(m,null));}
        else if(m instanceof BlockTree bt){if(bt.isStatic())post.append("(()=>"+scan(m,null)+")();\n");else f.append(scan(m,null));}}
      String sup=c.getExtendsClause()==null?(anon?sup(te):"$Obj"):cn((TypeElement)types.asElement(te.getSuperclass()));
      if(te.getKind()==ElementKind.ENUM)sup="$Enum";
      List<String> ifs=new ArrayList<>();for(TypeMirror i:te.getInterfaces()){TypeElement ie=(TypeElement)types.asElement(i);if(user(ie))ifs.add(cn(ie));}
      String body="class "+n+" extends "+sup+"{constructor(){super();"+f+"}\n"+b+"}";cls.pop();
      if(te.getKind()==ElementKind.ENUM)st.append("$st("+n+",'$vals',()=>["+c.getMembers().stream().filter(m->m instanceof VariableTree&&el(m)!=null&&((com.sun.source.tree.VariableTree)m).getModifiers().toString().length()>=0&&isConst(m)).map(m->n+"."+((VariableTree)m).getName()).collect(Collectors.joining(","))+"]);\n");
      if(anon)return "("+body+")";
      for(String i:ifs)post.append("$impl("+n+","+i+");\n");
      blocks.put(n,new String[]{sup,body+"\n"+st});return "";}
    boolean isConst(Tree m){Element e=el(m);return e!=null&&e.getKind()==ElementKind.ENUM_CONSTANT;}
    String sup(TypeElement te){TypeElement s=(TypeElement)types.asElement(te.getSuperclass());return user(s)?cn(s):"$Obj";}
    String def(TypeMirror t){return switch(t.getKind()){case BOOLEAN->"false";case INT,LONG,FLOAT,DOUBLE,SHORT,BYTE->"0";case CHAR->"'\\0'";default->"null";};}
    @Override public String visitMethod(MethodTree m,Void v){ExecutableElement e=(ExecutableElement)trees.getElement(getCurrentPath());List<String> ps=new ArrayList<>();int i=0,k=m.getParameters().size();for(VariableTree p:m.getParameters()){ps.add((m.getParameters().size()-1==i&&e.isVarArgs()?"...":"")+id(p.getName().toString()));i++;}
      String bd=scan(m.getBody(),null);boolean ct=e.getKind()==ElementKind.CONSTRUCTOR;if(ct)bd=bd.substring(0,bd.length()-1)+"return this;}";
      return (e.getModifiers().contains(Modifier.STATIC)?"static ":"")+mn(e)+"("+String.join(",",ps)+")"+bd;}
    @Override public String visitVariable(VariableTree t,Void v){Tree p=getCurrentPath().getParentPath().getLeaf();String i=t.getInitializer()==null?null:co(t.getInitializer(),ty(t));if(p instanceof ClassTree)return i;return "let "+id(t.getName().toString())+(i==null?"":"="+i);}
    // conversion implicite vers le type attendu (rien à faire : les nombres sont des doubles)
    String co(ExpressionTree e,TypeMirror to){return x(e);}
    @Override public String visitBlock(BlockTree b,Void v){StringBuilder s=new StringBuilder("{");for(StatementTree t:b.getStatements())s.append(st(t));return s+"}";}
    String st(StatementTree t){if(t instanceof ClassTree)return x(t);String r=x(t);return t instanceof VariableTree?r+";\n":r;}
    @Override public String visitExpressionStatement(ExpressionStatementTree t,Void v){return x(t.getExpression())+";\n";}
    @Override public String visitReturn(ReturnTree t,Void v){return "return "+x(t.getExpression())+";\n";}
    @Override public String visitThrow(ThrowTree t,Void v){return "throw "+x(t.getExpression())+";\n";}
    @Override public String visitIf(IfTree t,Void v){return "if"+x(t.getCondition())+st(t.getThenStatement())+(t.getElseStatement()==null?"":" else "+st(t.getElseStatement()));}
    @Override public String visitWhileLoop(WhileLoopTree t,Void v){return "while"+x(t.getCondition())+st(t.getStatement());}
    @Override public String visitDoWhileLoop(DoWhileLoopTree t,Void v){return "do "+st(t.getStatement())+"while"+x(t.getCondition())+";\n";}
    @Override public String visitForLoop(ForLoopTree t,Void v){String in=t.getInitializer().stream().map(q->x(q)).collect(Collectors.joining(","));in=in.replace(";\n","").replaceAll(",let ",",");return "for("+in+";"+x(t.getCondition())+";"+t.getUpdate().stream().map(q->x(q).replace(";\n","")).collect(Collectors.joining(","))+")"+st(t.getStatement());}
    @Override public String visitEnhancedForLoop(EnhancedForLoopTree t,Void v){return "for(const "+id(t.getVariable().getName().toString())+" of "+x(t.getExpression())+")"+st(t.getStatement());}
    @Override public String visitBreak(BreakTree t,Void v){return "break"+(t.getLabel()==null?"":" "+t.getLabel())+";\n";}
    @Override public String visitContinue(ContinueTree t,Void v){return "continue"+(t.getLabel()==null?"":" "+t.getLabel())+";\n";}
    @Override public String visitLabeledStatement(LabeledStatementTree t,Void v){return t.getLabel()+":"+st(t.getStatement());}
    @Override public String visitAssert(AssertTree t,Void v){return ";";}
    @Override public String visitEmptyStatement(EmptyStatementTree t,Void v){return ";";}
    @Override public String visitSwitch(SwitchTree t,Void v){TypeMirror q=ty(((ParenthesizedTree)t.getExpression()).getExpression());Element qe=types.asElement(q);boolean en=qe!=null&&qe.getKind()==ElementKind.ENUM;StringBuilder s=new StringBuilder("switch"+x(t.getExpression())+"{");for(CaseTree c:t.getCases()){if(c.getExpressions().isEmpty())s.append("default:");for(ExpressionTree e:c.getExpressions())s.append("case "+(en?cn((TypeElement)qe)+"."+e:x(e))+":");for(StatementTree z:c.getStatements())s.append(new Object(){String r=scan(new TreePath(getCurrentPath(),c).getLeaf()==null?z:z,null);}.r).append(";");}return s+"}";}
    @Override public String visitTry(TryTree t,Void v){String s="try"+x(t.getBlock());for(CatchTree c:t.getCatches())s+="catch("+c.getParameter().getName()+")"+x(c.getBlock());if(t.getFinallyBlock()!=null)s+="finally"+x(t.getFinallyBlock());return s;}
    @Override public String visitParenthesized(ParenthesizedTree t,Void v){return "("+x(t.getExpression())+")";}
    @Override public String visitLiteral(LiteralTree t,Void v){Object o=t.getValue();if(o==null)return "null";if(o instanceof String||o instanceof Character)return js(o.toString());return o.toString();}
    String js(String s){StringBuilder b=new StringBuilder("\"");for(char c:s.toCharArray())b.append(c=='"'?"\\\"":c=='\\'?"\\\\":c=='\n'?"\\n":c<32?String.format("\\x%02x",(int)c):""+c);return b+"\"";}
    @Override public String visitIdentifier(IdentifierTree t,Void v){Element e=trees.getElement(getCurrentPath());String n=t.getName().toString();if(n.equals("this"))return "this";if(n.equals("super"))return "super";if(e==null)return n;
      if(e instanceof TypeElement te)return user(te)?cn(te):"$"+te.getSimpleName();
      if(e.getKind()==ElementKind.FIELD||e.getKind()==ElementKind.ENUM_CONSTANT){if(e.getModifiers().contains(Modifier.STATIC))return cn((TypeElement)e.getEnclosingElement())+"."+id(n);return "this."+id(n);}return id(n);}
    @Override public String visitMemberSelect(MemberSelectTree t,Void v){Element e=trees.getElement(getCurrentPath());String n=t.getIdentifier().toString();if(e instanceof TypeElement te)return user(te)?cn(te):"$"+te.getSimpleName();if(n.equals("length")&&ty(t.getExpression()).getKind()==TypeKind.ARRAY)return x(t.getExpression())+".length";
      if(e!=null&&e.getModifiers().contains(Modifier.STATIC)){TypeElement o=(TypeElement)e.getEnclosingElement();return (user(o)?cn(o):"$"+o.getSimpleName())+"."+id(n);}if(n.equals("this"))return "this";return x(t.getExpression())+"."+id(n);}
    boolean fi(TypeElement t){if(t.getKind()!=ElementKind.INTERFACE)return false;int k=0;for(Element m:t.getEnclosedElements())if(m.getKind()==ElementKind.METHOD&&m.getModifiers().contains(Modifier.ABSTRACT))k++;return k==1&&!t.getSimpleName().toString().equals("Comparable")&&!t.getSimpleName().toString().equals("Comparator")&&!t.getSimpleName().toString().equals("Iterable");}
    String va(ExecutableElement m,List<? extends ExpressionTree> a){return args(a);}
    @Override public String visitMethodInvocation(MethodInvocationTree t,Void v){ExecutableElement m=(ExecutableElement)trees.getElement(getCurrentPath());ExpressionTree s=t.getMethodSelect();String n=m.getSimpleName().toString(),a=args(t.getArguments());TypeElement o=(TypeElement)m.getEnclosingElement();boolean sta=m.getModifiers().contains(Modifier.STATIC);
      String full=s.toString();if(full.equals("super")||full.equals("this")){if(!user(o))return "0";return full+"."+mn(m)+"("+a+")";}
      if(user(o)){String nm=mn(m);if(sta)return cn(o)+"."+nm+"("+a+")";String r=s instanceof MemberSelectTree ms?x(ms.getExpression()):"this";if(fi(o))return "$fi("+r+",'"+nm+"')("+a+")";
        if(o.getKind()==ElementKind.ENUM&&!m.getModifiers().contains(Modifier.STATIC)){}return r+"."+nm+"("+a+")";}
      if(sta){if(n.equals("values")||n.equals("valueOf")&&types.asElement(m.getReturnType())!=null&&user(types.asElement(m.getReturnType())))return cn(o)+".$vals";return "$"+o.getSimpleName()+"."+n+"("+a+")";}
      String r=s instanceof MemberSelectTree ms?x(ms.getExpression()):"this";String on=o.getQualifiedName().toString();
      if(n.equals("equals"))return "$eq("+r+","+a+")";if(n.equals("compareTo"))return "$cmp("+r+","+a+")";if(n.equals("toString"))return "$str("+r+")";if(n.equals("hashCode"))return "$hash("+r+")";
      if(on.equals("java.lang.String")||on.equals("java.lang.CharSequence"))return "$S."+n+"("+r+(a.isEmpty()?"":","+a)+")";
      if(Set.of("java.lang.Number","java.lang.Integer","java.lang.Long","java.lang.Float","java.lang.Double","java.lang.Boolean").contains(on))return n.equals("intValue")||n.equals("longValue")?"Math.trunc("+r+")":"("+r+")";
      if(on.equals("java.lang.Enum"))return r+"."+n+"()";
      if(n.equals("remove")&&on.startsWith("java.util")&&m.getParameters().size()==1&&m.getParameters().get(0).asType().getKind()==TypeKind.INT)return r+".removeAt("+a+")";
      if(fi(o)&&!on.startsWith("com.badlogic"))return "$fi("+r+",'"+n+"')("+a+")";
      return r+"."+n+"("+a+")";}
    @Override public String visitNewClass(NewClassTree t,Void v){TypeElement te=(TypeElement)types.asElement(ty(t));ExecutableElement m=(ExecutableElement)trees.getElement(getCurrentPath());if(t.getClassBody()!=null){String c=scan(t.getClassBody(),null);return "(new "+c+"()"+(te!=null&&user(types.asElement(te.getSuperclass()))?".$c$"+t.getArguments().size()+"("+args(t.getArguments())+")":"")+")";}
      if(user(te))return "new "+cn(te)+"()."+mn(m)+"("+args(t.getArguments())+")";return "new $"+te.getSimpleName()+"("+args(t.getArguments())+")";}
    @Override public String visitNewArray(NewArrayTree t,Void v){if(t.getInitializers()!=null)return "["+args(t.getInitializers())+"]";TypeMirror q=ty(t);for(int i=0;i<t.getDimensions().size();i++)q=((ArrayType)q).getComponentType();return "$arr(["+args(t.getDimensions())+"],"+def(q)+")";}
    @Override public String visitArrayAccess(ArrayAccessTree t,Void v){return x(t.getExpression())+"["+x(t.getIndex())+"]";}
    @Override public String visitAssignment(AssignmentTree t,Void v){return x(t.getVariable())+"="+x(t.getExpression());}
    String op(Tree.Kind k){return switch(k){case PLUS,PLUS_ASSIGNMENT->"+";case MINUS,MINUS_ASSIGNMENT->"-";case MULTIPLY,MULTIPLY_ASSIGNMENT->"*";case DIVIDE,DIVIDE_ASSIGNMENT->"/";case REMAINDER,REMAINDER_ASSIGNMENT->"%";case EQUAL_TO->"===";case NOT_EQUAL_TO->"!==";case LESS_THAN->"<";case GREATER_THAN->">";case LESS_THAN_EQUAL->"<=";case GREATER_THAN_EQUAL->">=";case CONDITIONAL_AND->"&&";case CONDITIONAL_OR->"||";case AND,AND_ASSIGNMENT->"&";case OR,OR_ASSIGNMENT->"|";case XOR,XOR_ASSIGNMENT->"^";case LEFT_SHIFT,LEFT_SHIFT_ASSIGNMENT->"<<";case RIGHT_SHIFT,RIGHT_SHIFT_ASSIGNMENT->">>";case UNSIGNED_RIGHT_SHIFT->">>>";default->throw new RuntimeException(""+k);};}
    @Override public String visitCompoundAssignment(CompoundAssignmentTree t,Void v){String l=x(t.getVariable()),r=x(t.getExpression()),o=op(t.getKind());boolean li=integral(ty(t.getVariable()));boolean str=ty(t.getVariable()).toString().equals("java.lang.String");if(li&&(!integral(ty(t.getExpression()))||o.equals("/")))return l+"=Math.trunc("+l+o+"("+r+"))";if(str)return l+"+="+r;return l+o+"="+r;}
    @Override public String visitBinary(BinaryTree t,Void v){String l=x(t.getLeftOperand()),r=x(t.getRightOperand()),o=op(t.getKind());if(o.equals("/")&&integral(ty(t.getLeftOperand()))&&integral(ty(t.getRightOperand())))return "Math.trunc("+l+"/"+r+")";if((o.equals("===")||o.equals("!=="))&&(l.equals("null")||r.equals("null")))o=o.substring(0,2);
      if(o.equals("&")||o.equals("|"))if(ty(t.getLeftOperand()).getKind()==TypeKind.BOOLEAN)return "(("+l+o+r+")!==0)";return l+o+r;}
    @Override public String visitUnary(UnaryTree t,Void v){String e=x(t.getExpression());return switch(t.getKind()){case UNARY_MINUS->"-"+(e.startsWith("-")?"("+e+")":e);case UNARY_PLUS->e;case LOGICAL_COMPLEMENT->"!"+e;case BITWISE_COMPLEMENT->"~"+e;case PREFIX_INCREMENT->"++"+e;case PREFIX_DECREMENT->"--"+e;case POSTFIX_INCREMENT->e+"++";case POSTFIX_DECREMENT->e+"--";default->throw new RuntimeException();};}
    @Override public String visitConditionalExpression(ConditionalExpressionTree t,Void v){return "("+x(t.getCondition())+"?"+x(t.getTrueExpression())+":"+x(t.getFalseExpression())+")";}
    @Override public String visitTypeCast(TypeCastTree t,Void v){TypeMirror to=ty(t.getType());String e=x(t.getExpression());if(integral(to)&&to.getKind().isPrimitive()&&!integral(ty(t.getExpression())))return "Math.trunc("+e+")";return e;}
    @Override public String visitInstanceOf(InstanceOfTree t,Void v){TypeElement te=(TypeElement)types.asElement(ty(t.getType()));String e=x(t.getExpression());return user(te)?(te.getKind()==ElementKind.INTERFACE?"$is("+e+","+cn(te)+")":"("+e+" instanceof "+cn(te)+")"):"$isj("+e+",'"+te.getSimpleName()+"')";}
    @Override public String visitLambdaExpression(LambdaExpressionTree t,Void v){return "(("+t.getParameters().stream().map(p->id(p.getName().toString())).collect(Collectors.joining(","))+")=>"+(t.getBodyKind()==LambdaExpressionTree.BodyKind.EXPRESSION?"("+x(t.getBody())+")":x(t.getBody()))+")";}
    @Override public String visitMemberReference(MemberReferenceTree t,Void v){ExecutableElement m=(ExecutableElement)trees.getElement(getCurrentPath());TypeElement o=(TypeElement)m.getEnclosingElement();String n=user(o)?mn(m):m.getSimpleName().toString();if(t.getMode()==MemberReferenceTree.ReferenceMode.NEW)return "((...a)=>new "+(user(o)?cn(o)+"()."+n+"(...a)":"$"+o.getSimpleName()+"(...a)")+")";if(m.getModifiers().contains(Modifier.STATIC))return "((...a)=>"+(user(o)?cn(o):"$"+o.getSimpleName())+"."+n+"(...a))";Element q=el(t.getQualifierExpression());if(q instanceof TypeElement)return "((o,...a)=>o."+n+"(...a))";return "((...a)=>"+x(t.getQualifierExpression())+"."+n+"(...a))";}
  }
  public static void main(String[] a)throws Exception{JavaCompiler c=ToolProvider.getSystemJavaCompiler();StandardJavaFileManager fm=c.getStandardFileManager(null,null,null);List<Path> fs=new ArrayList<>();for(String d:new String[]{"stubs","src"})try(var s=Files.walk(Path.of(d))){s.filter(p->p.toString().endsWith(".java")).forEach(fs::add);}
    JavacTask t=(JavacTask)c.getTask(null,fm,null,List.of("-proc:none","-nowarn"),null,fm.getJavaFileObjectsFromPaths(fs));trees=Trees.instance(t);types=t.getTypes();els=t.getElements();List<CompilationUnitTree> us=new ArrayList<>();for(var u:t.parse())us.add(u);t.analyze();
    // classes mères d'abord
    Map<String,String> done=new LinkedHashMap<>();
    for(var u:us){if(!u.getPackageName().toString().startsWith(PK))continue;cu=u;main=new StringBuilder();new G().scan(new TreePath(u),null);for(Tree d:u.getTypeDecls()){}done.put(u.getSourceFile().getName().replaceAll(".*/|\\.java",""),main.toString());}
    StringBuilder o=new StringBuilder();for(String n:blocks.keySet())emit(n,o);Files.writeString(Path.of(a[0]),o+"\n//POST\n"+post);System.out.println(done.keySet());}
}
